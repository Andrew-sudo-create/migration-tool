import { Octokit } from "@octokit/rest";

export function createGithubClient(token) {
  if (!token) {
    throw new Error("Missing GITHUB_TOKEN environment variable");
  }
  return new Octokit({ auth: token });
}

export async function getBranchHeadSha(octokit, owner, repo, branch) {
  const response = await octokit.repos.getBranch({ owner, repo, branch });
  return response.data.commit.sha;
}

export async function getCompareFiles(octokit, owner, repo, baseSha, headSha) {
  const response = await octokit.repos.compareCommits({
    owner,
    repo,
    base: baseSha,
    head: headSha,
  });
  return response.data.files || [];
}

export async function getFileContentAtRef(octokit, owner, repo, filePath, ref) {
  const response = await octokit.repos.getContent({
    owner,
    repo,
    path: filePath,
    ref,
  });

  if (Array.isArray(response.data)) {
    throw new Error(`Expected file but got directory for ${filePath}`);
  }

  return Buffer.from(response.data.content, response.data.encoding).toString("utf8");
}

export async function ensureBranchFromBase(octokit, owner, repo, branchName, baseBranch) {
  const baseSha = await getBranchHeadSha(octokit, owner, repo, baseBranch);
  const ref = `refs/heads/${branchName}`;
  try {
    await octokit.git.createRef({ owner, repo, ref, sha: baseSha });
  } catch (error) {
    if (error.status === 422) {
      return;
    }
    throw error;
  }
}

async function getExistingPathSha(octokit, owner, repo, path, ref) {
  try {
    const response = await octokit.repos.getContent({ owner, repo, path, ref });
    if (Array.isArray(response.data)) {
      return null;
    }
    return response.data.sha;
  } catch (error) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function applyFileChange(octokit, owner, repo, branch, change, commitMessage) {
  const existingSha = await getExistingPathSha(octokit, owner, repo, change.targetPath, branch);
  if (change.status === "removed") {
    if (!existingSha) {
      return;
    }
    await octokit.repos.deleteFile({
      owner,
      repo,
      path: change.targetPath,
      branch,
      message: commitMessage,
      sha: existingSha,
    });
    return;
  }

  const contentBase64 = Buffer.from(change.content || "", "utf8").toString("base64");
  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: change.targetPath,
    branch,
    message: commitMessage,
    content: contentBase64,
    sha: existingSha || undefined,
  });
}

export async function createPullRequestIfNeeded({
  octokit,
  owner,
  repo,
  branch,
  baseBranch,
  title,
  body,
  draft = false,
  labels = [],
}) {
  try {
    const response = await octokit.pulls.create({
      owner,
      repo,
      title,
      body,
      head: branch,
      base: baseBranch,
      draft,
    });

    if (labels.length > 0) {
      await octokit.issues.addLabels({
        owner,
        repo,
        issue_number: response.data.number,
        labels,
      });
    }

    return response.data.html_url;
  } catch (error) {
    if (error.status === 422) {
      const existing = await octokit.pulls.list({
        owner,
        repo,
        state: "open",
        head: `${owner}:${branch}`,
        base: baseBranch,
      });
      if (existing.data.length > 0) {
        return existing.data[0].html_url;
      }
    }
    throw error;
  }
}

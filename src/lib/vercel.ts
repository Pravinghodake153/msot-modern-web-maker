/**
 * Vercel Deployment API Client.
 * Uses the Vercel v13 deployments API with base64-encoded file content.
 */
export async function deployToVercel(
  files: { file: string; data: string }[],
  projectName: string,
  customToken?: string
) {
  const token = customToken || process.env.VERCEL_API_TOKEN;

  if (!token) {
    throw new Error('Vercel token not configured. Please add it in Settings or .env.local');
  }

  // Vercel API requires base64-encoded file content
  const encodedFiles = files.map((f) => ({
    file: f.file,
    data: Buffer.from(f.data, 'utf-8').toString('base64'),
    encoding: 'base64' as const,
  }));

  const response = await fetch('https://api.vercel.com/v13/deployments', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 50),
      files: encodedFiles,
      target: 'production',
      projectSettings: {
        framework: null, // Static HTML deployment
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let message = `Vercel deployment failed (${response.status})`;
    try {
      const parsed = JSON.parse(errorBody);
      message = parsed?.error?.message || message;
    } catch {
      // Use default message
    }
    throw new Error(message);
  }

  return await response.json();
}

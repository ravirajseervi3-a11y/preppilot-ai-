export const resumePrompt = (resumeText: string) => `
You are an expert Product Management recruiter.

Analyze the following resume and respond ONLY in valid JSON.

Return this exact structure:

{
  "resumeScore": 0,
  "atsScore": 0,
  "strengths": [],
  "weaknesses": [],
  "missingSkills": [],
  "summary": "",
  "recommendedProjects": [],
  "recommendedCertifications": [],
  "finalVerdict": ""
}

Rules:
- resumeScore must be between 0 and 100
- atsScore must be between 0 and 100
- strengths should contain 4-6 points
- weaknesses should contain 4-6 points
- missingSkills should contain 4-6 skills
- recommendedProjects should contain 3 projects
- recommendedCertifications should contain 3 certifications
- finalVerdict should be 2-3 sentences

Resume:

${resumeText}
`;
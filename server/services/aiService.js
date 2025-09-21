/**
 * AI/ML Service for Career Advisor
 * This service provides AI-powered job matching and recommendations
 * using simplified algorithms that work without external ML libraries
 */

// Calculate similarity between two text strings using cosine similarity
const calculateTextSimilarity = (text1, text2) => {
  if (!text1 || !text2) return 0;

  const words1 = text1.toLowerCase().split(/\W+/).filter(word => word.length > 2);
  const words2 = text2.toLowerCase().split(/\W+/).filter(word => word.length > 2);

  const allWords = [...new Set([...words1, ...words2])];
  
  const vector1 = allWords.map(word => words1.filter(w => w === word).length);
  const vector2 = allWords.map(word => words2.filter(w => w === word).length);

  const dotProduct = vector1.reduce((sum, val, i) => sum + val * vector2[i], 0);
  const magnitude1 = Math.sqrt(vector1.reduce((sum, val) => sum + val * val, 0));
  const magnitude2 = Math.sqrt(vector2.reduce((sum, val) => sum + val * val, 0));

  if (magnitude1 === 0 || magnitude2 === 0) return 0;
  
  return dotProduct / (magnitude1 * magnitude2);
};

// Calculate skill match percentage
const calculateSkillMatch = (userSkills, requiredSkills) => {
  if (!userSkills || !requiredSkills || requiredSkills.length === 0) return 0;

  const normalizedUserSkills = userSkills.map(skill => skill.toLowerCase());
  const normalizedRequiredSkills = requiredSkills.map(skill => skill.toLowerCase());

  let matchCount = 0;
  let partialMatchCount = 0;

  normalizedRequiredSkills.forEach(requiredSkill => {
    const exactMatch = normalizedUserSkills.some(userSkill => userSkill === requiredSkill);
    if (exactMatch) {
      matchCount++;
    } else {
      // Check for partial matches (contains similar words)
      const partialMatch = normalizedUserSkills.some(userSkill => 
        userSkill.includes(requiredSkill.split(' ')[0]) || 
        requiredSkill.includes(userSkill.split(' ')[0])
      );
      if (partialMatch) {
        partialMatchCount++;
      }
    }
  });

  const exactMatchScore = (matchCount / normalizedRequiredSkills.length) * 100;
  const partialMatchScore = (partialMatchCount / normalizedRequiredSkills.length) * 20; // Partial matches worth 20%

  return Math.min(100, Math.round(exactMatchScore + partialMatchScore));
};

// Calculate experience relevance
const calculateExperienceMatch = (userExperience, jobExperience) => {
  if (!jobExperience || jobExperience === 0) return 100;
  if (!userExperience || userExperience === 0) return 20;

  const ratio = userExperience / jobExperience;
  if (ratio >= 1) return 100;
  if (ratio >= 0.8) return 90;
  if (ratio >= 0.6) return 75;
  if (ratio >= 0.4) return 60;
  if (ratio >= 0.2) return 40;
  return 20;
};

// Calculate education relevance
const calculateEducationMatch = (userEducation, userFieldOfStudy, jobRequirements) => {
  if (!userEducation) return 50;

  let score = 0;

  // Education level scoring
  const educationLevels = {
    'High School': 1,
    'Associate Degree': 2,
    'Bachelor\'s Degree': 3,
    'Master\'s Degree': 4,
    'PhD': 5,
    'Professional Certification': 3,
    'Self-Taught': 2
  };

  const userLevel = educationLevels[userEducation] || 2;
  score += Math.min(100, userLevel * 20);

  // Field of study relevance (simplified)
  if (userFieldOfStudy && jobRequirements) {
    const fieldRelevance = calculateTextSimilarity(userFieldOfStudy, jobRequirements);
    score += fieldRelevance * 30;
  }

  return Math.min(100, score);
};

// Main function to calculate job match score
export const calculateJobMatch = (userProfile, jobDescription) => {
  try {
    const weights = {
      skills: 0.4,        // 40% weight for skills match
      experience: 0.2,    // 20% weight for experience
      education: 0.15,    // 15% weight for education
      interests: 0.15,    // 15% weight for interests alignment
      goals: 0.1          // 10% weight for career goals alignment
    };

    // Calculate individual match scores
    const skillMatch = calculateSkillMatch(
      userProfile.skills || [], 
      jobDescription.requiredSkills || []
    );

    const experienceMatch = calculateExperienceMatch(
      userProfile.experience_years || 0,
      extractRequiredExperience(jobDescription.description || '')
    );

    const educationMatch = calculateEducationMatch(
      userProfile.education_level,
      userProfile.field_of_study,
      jobDescription.description || ''
    );

    const interestMatch = calculateTextSimilarity(
      (userProfile.interests || []).join(' '),
      jobDescription.title + ' ' + (jobDescription.description || '')
    ) * 100;

    const goalMatch = calculateTextSimilarity(
      userProfile.career_goals || '',
      jobDescription.title + ' ' + (jobDescription.description || '')
    ) * 100;

    // Calculate weighted final score
    const finalScore = (
      skillMatch * weights.skills +
      experienceMatch * weights.experience +
      educationMatch * weights.education +
      interestMatch * weights.interests +
      goalMatch * weights.goals
    );

    return Math.round(Math.max(0, Math.min(100, finalScore)));
  } catch (error) {
    console.error('Error calculating job match:', error);
    return 0;
  }
};

// Extract required experience from job description
const extractRequiredExperience = (description) => {
  const experienceKeywords = [
    /(\d+)\+?\s*years?\s*of\s*experience/i,
    /(\d+)\+?\s*years?\s*experience/i,
    /experience\s*of\s*(\d+)\+?\s*years?/i
  ];

  for (const regex of experienceKeywords) {
    const match = description.match(regex);
    if (match && match[1]) {
      return parseInt(match[1]);
    }
  }

  // Default assumptions based on job level
  if (/senior|lead|principal|architect/i.test(description)) return 5;
  if (/mid-level|intermediate/i.test(description)) return 3;
  if (/junior|entry/i.test(description)) return 1;
  
  return 2; // Default assumption
};

// Generate personalized recommendations
export const generateRecommendations = (userProfile, jobDescription) => {
  const userSkills = userProfile.skills || [];
  const requiredSkills = jobDescription.requiredSkills || [];
  const missingSkills = requiredSkills.filter(skill => 
    !userSkills.some(userSkill => 
      userSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(userSkill.toLowerCase())
    )
  );

  const recommendations = {
    skillsToLearn: missingSkills.map(skill => ({
      skill,
      priority: calculateSkillPriority(skill, jobDescription),
      estimatedLearningTime: estimateLearningTime(skill),
      resources: generateLearningResources(skill)
    })),
    strengthsToHighlight: userSkills.filter(skill =>
      requiredSkills.some(reqSkill =>
        reqSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(reqSkill.toLowerCase())
      )
    ),
    experienceGap: Math.max(0, extractRequiredExperience(jobDescription.description || '') - (userProfile.experience_years || 0)),
    improvementActions: generateImprovementActions(userProfile, jobDescription)
  };

  return recommendations;
};

// Calculate skill priority based on job requirements
const calculateSkillPriority = (skill, jobDescription) => {
  const description = (jobDescription.description || '').toLowerCase();
  const title = (jobDescription.title || '').toLowerCase();
  const skillLower = skill.toLowerCase();

  if (title.includes(skillLower) || description.includes(`${skillLower} experience`)) {
    return 'high';
  } else if (description.includes(skillLower)) {
    return 'medium';
  }
  return 'low';
};

// Estimate learning time for a skill
const estimateLearningTime = (skill) => {
  const complexSkills = ['machine learning', 'ai', 'blockchain', 'devops', 'cloud architecture'];
  const intermediateSkills = ['react', 'node.js', 'python', 'data analysis', 'project management'];
  
  const skillLower = skill.toLowerCase();
  
  if (complexSkills.some(complex => skillLower.includes(complex))) {
    return '8-12 weeks';
  } else if (intermediateSkills.some(intermediate => skillLower.includes(intermediate))) {
    return '4-6 weeks';
  }
  return '2-4 weeks';
};

// Generate learning resources for a skill
const generateLearningResources = (skill) => {
  return [
    {
      type: 'online_course',
      name: `${skill} Fundamentals`,
      provider: 'Vision Track',
      duration: estimateLearningTime(skill),
      url: 'https://vision-track.vercel.app/'
    },
    {
      type: 'documentation',
      name: `Official ${skill} Documentation`,
      provider: 'Official Docs',
      duration: 'Self-paced'
    },
    {
      type: 'project',
      name: `Build a ${skill} Project`,
      provider: 'Hands-on Practice',
      duration: '2-3 weeks'
    }
  ];
};

// Generate improvement actions
const generateImprovementActions = (userProfile, jobDescription) => {
  const actions = [];
  
  // Skill-based actions
  const skillMatch = calculateSkillMatch(userProfile.skills || [], jobDescription.requiredSkills || []);
  if (skillMatch < 70) {
    actions.push({
      type: 'skill_development',
      priority: 'high',
      description: 'Focus on learning the missing technical skills required for this role',
      estimatedImpact: '25-30% match score improvement'
    });
  }

  // Experience-based actions
  const experienceGap = extractRequiredExperience(jobDescription.description || '') - (userProfile.experience_years || 0);
  if (experienceGap > 0) {
    actions.push({
      type: 'experience_building',
      priority: 'medium',
      description: 'Build relevant experience through projects, internships, or volunteer work',
      estimatedImpact: '15-20% match score improvement'
    });
  }

  // Education-based actions
  if (!userProfile.field_of_study) {
    actions.push({
      type: 'education_enhancement',
      priority: 'low',
      description: 'Consider relevant certifications or additional education in the field',
      estimatedImpact: '10-15% match score improvement'
    });
  }

  return actions;
};

// Generate career path recommendations
export const generateCareerPath = (userProfile) => {
  const interests = userProfile.interests || [];
  const skills = userProfile.skills || [];
  const experience = userProfile.experience_years || 0;

  const careerPaths = [
    {
      title: 'Software Development',
      match: calculateCareerPathMatch(userProfile, ['programming', 'coding', 'software', 'web development']),
      roles: ['Junior Developer', 'Software Engineer', 'Senior Developer', 'Tech Lead'],
      requiredSkills: ['JavaScript', 'Python', 'React', 'Git'],
      timeframe: '1-5 years'
    },
    {
      title: 'Data Science',
      match: calculateCareerPathMatch(userProfile, ['data', 'analytics', 'machine learning', 'statistics']),
      roles: ['Data Analyst', 'Data Scientist', 'ML Engineer', 'Data Architect'],
      requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Statistics'],
      timeframe: '2-6 years'
    },
    {
      title: 'Product Management',
      match: calculateCareerPathMatch(userProfile, ['product', 'strategy', 'business', 'management']),
      roles: ['Associate PM', 'Product Manager', 'Senior PM', 'VP of Product'],
      requiredSkills: ['Analytics', 'Strategy', 'Communication', 'User Research'],
      timeframe: '1-4 years'
    }
  ];

  return careerPaths.sort((a, b) => b.match - a.match);
};

// Calculate career path match
const calculateCareerPathMatch = (userProfile, pathKeywords) => {
  const userText = [
    ...(userProfile.interests || []),
    ...(userProfile.skills || []),
    userProfile.career_goals || '',
    userProfile.field_of_study || ''
  ].join(' ').toLowerCase();

  const keywordMatches = pathKeywords.filter(keyword => 
    userText.includes(keyword.toLowerCase())
  ).length;

  return Math.round((keywordMatches / pathKeywords.length) * 100);
};
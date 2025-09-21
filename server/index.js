import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { supabase } from './lib/supabase.js';
import { calculateJobMatch, generateRecommendations } from './services/aiService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Get user analytics
app.get('/api/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Generate analytics data
    const analytics = await generateAnalytics(profile);
    
    res.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get job recommendations with AI matching
app.post('/api/job-match', async (req, res) => {
  try {
    const { userProfile, jobDescription } = req.body;
    
    if (!userProfile || !jobDescription) {
      return res.status(400).json({ error: 'User profile and job description are required' });
    }

    const matchScore = calculateJobMatch(userProfile, jobDescription);
    const recommendations = generateRecommendations(userProfile, jobDescription);
    
    res.json({
      matchScore,
      recommendations,
      learningPath: generateLearningPath(userProfile, jobDescription)
    });
  } catch (error) {
    console.error('Error calculating job match:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate skill gap analysis
app.post('/api/skill-gap-analysis', async (req, res) => {
  try {
    const { userSkills, targetRole } = req.body;
    
    const analysis = generateSkillGapAnalysis(userSkills, targetRole);
    
    res.json(analysis);
  } catch (error) {
    console.error('Error generating skill gap analysis:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate analytics data
const generateAnalytics = async (profile) => {
  // Simulate market data analysis
  const trendingSkills = [
    { skill: 'Python', demand: 95, change: 12, avgSalary: 120000 },
    { skill: 'React', demand: 90, change: 8, avgSalary: 110000 },
    { skill: 'AI/ML', demand: 88, change: 25, avgSalary: 140000 },
    { skill: 'Cloud Computing', demand: 85, change: 15, avgSalary: 130000 },
    { skill: 'Data Analysis', demand: 82, change: 6, avgSalary: 105000 },
  ];

  // Calculate skill gaps based on user's profile
  const userSkillGaps = calculateUserSkillGaps(profile);
  
  // Generate job recommendations
  const jobRecommendations = await generateJobRecommendations(profile);

  return {
    trendingSkills,
    userSkillGaps,
    jobRecommendations,
    marketInsights: {
      totalJobs: 15234,
      averageSalaryGrowth: 12,
      skillDemandTrend: 'upward'
    }
  };
};

// Calculate user skill gaps
const calculateUserSkillGaps = (profile) => {
  const userSkills = profile.skills || [];
  
  // Define important skills for different career paths
  const importantSkills = {
    'Software Development': [
      { skill: 'JavaScript', importance: 95 },
      { skill: 'React', importance: 90 },
      { skill: 'Node.js', importance: 85 },
      { skill: 'Database Design', importance: 80 }
    ],
    'Data Science': [
      { skill: 'Python', importance: 95 },
      { skill: 'Machine Learning', importance: 90 },
      { skill: 'SQL', importance: 85 },
      { skill: 'Data Visualization', importance: 80 }
    ],
    'Product Management': [
      { skill: 'Analytics', importance: 90 },
      { skill: 'User Research', importance: 85 },
      { skill: 'Project Management', importance: 80 },
      { skill: 'Communication', importance: 95 }
    ]
  };

  // Determine career path from interests
  const careerPath = profile.interests?.[0] || 'Software Development';
  const relevantSkills = importantSkills[careerPath] || importantSkills['Software Development'];

  return relevantSkills.map(({ skill, importance }) => {
    const userLevel = userSkills.includes(skill) ? 70 : 20; // Simplified calculation
    return {
      skill,
      importance,
      userLevel,
      gap: importance - userLevel
    };
  });
};

// Generate job recommendations
const generateJobRecommendations = async (profile) => {
  // Mock job data - in a real app, this would come from a job database
  const mockJobs = [
    {
      id: 1,
      title: 'Senior Software Engineer',
      company: 'TechCorp',
      location: 'San Francisco, CA',
      salary: '$130k - $180k',
      requiredSkills: ['React', 'Node.js', 'Python', 'AWS'],
      description: 'Build scalable web applications using modern technologies and work with a dynamic team to deliver high-quality software solutions.'
    },
    {
      id: 2,
      title: 'Data Scientist',
      company: 'DataFlow Inc',
      location: 'New York, NY',
      salary: '$120k - $160k',
      requiredSkills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
      description: 'Analyze large datasets to derive actionable insights and build predictive models to drive business decisions.'
    },
    {
      id: 3,
      title: 'Full Stack Developer',
      company: 'StartupX',
      location: 'Austin, TX',
      salary: '$100k - $140k',
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
      description: 'Work on both frontend and backend development of our innovative platform in a fast-paced startup environment.'
    },
    {
      id: 4,
      title: 'Product Manager',
      company: 'InnovateCorp',
      location: 'Seattle, WA',
      salary: '$140k - $190k',
      requiredSkills: ['Product Strategy', 'Analytics', 'User Research', 'Communication'],
      description: 'Lead product development initiatives and work cross-functionally to bring innovative products to market.'
    }
  ];

  // Calculate match scores for each job
  return mockJobs.map(job => ({
    ...job,
    match: calculateJobMatch(profile, job)
  })).sort((a, b) => b.match - a.match);
};

// Generate skill gap analysis
const generateSkillGapAnalysis = (userSkills, targetRole) => {
  const roleRequirements = {
    'Software Engineer': ['JavaScript', 'React', 'Node.js', 'Git', 'Testing'],
    'Data Scientist': ['Python', 'Machine Learning', 'Statistics', 'SQL', 'Visualization'],
    'Product Manager': ['Analytics', 'Strategy', 'Communication', 'Research', 'Leadership']
  };

  const requiredSkills = roleRequirements[targetRole] || [];
  const missingSkills = requiredSkills.filter(skill => !userSkills.includes(skill));
  const matchingSkills = requiredSkills.filter(skill => userSkills.includes(skill));

  return {
    targetRole,
    matchingSkills,
    missingSkills,
    matchPercentage: Math.round((matchingSkills.length / requiredSkills.length) * 100),
    recommendations: missingSkills.map(skill => ({
      skill,
      priority: 'high',
      estimatedTimeToLearn: '2-4 weeks'
    }))
  };
};

// Generate learning path
const generateLearningPath = (userProfile, jobDescription) => {
  return [
    {
      skill: 'Machine Learning Fundamentals',
      level: 'Beginner',
      duration: '4 weeks',
      description: 'Learn the basics of ML algorithms and data preprocessing'
    },
    {
      skill: 'Cloud Architecture',
      level: 'Intermediate',
      duration: '6 weeks',
      description: 'Master cloud computing concepts and AWS services'
    },
    {
      skill: 'Advanced React Patterns',
      level: 'Advanced',
      duration: '3 weeks',
      description: 'Build complex UIs with advanced React techniques'
    }
  ];
};

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
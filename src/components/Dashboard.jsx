import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Award, 
  BookOpen, 
  BarChart3,
  User,
  LogOut,
  ExternalLink,
  Star,
  ArrowUp,
  ArrowDown,
  Users,
  Briefcase,
  CheckCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import LoadingSpinner from './LoadingSpinner';

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  // Mock data for demonstration
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setAnalytics({
        trendingSkills: [
          { skill: 'Python', demand: 95, change: 12 },
          { skill: 'React', demand: 90, change: 8 },
          { skill: 'AI/ML', demand: 88, change: 25 },
          { skill: 'Cloud Computing', demand: 85, change: 15 },
          { skill: 'Data Analysis', demand: 82, change: 6 },
        ],
        userSkillGaps: [
          { skill: 'Machine Learning', importance: 90, userLevel: 30 },
          { skill: 'Cloud Architecture', importance: 85, userLevel: 40 },
          { skill: 'Data Visualization', importance: 80, userLevel: 60 },
          { skill: 'DevOps', importance: 75, userLevel: 20 },
        ],
        recommendedJobs: [
          {
            id: 1,
            title: 'Senior Software Engineer',
            company: 'TechCorp',
            location: 'San Francisco, CA',
            salary: '$130k - $180k',
            match: 85,
            requiredSkills: ['React', 'Node.js', 'Python', 'AWS'],
            description: 'Build scalable web applications using modern technologies...'
          },
          {
            id: 2,
            title: 'Data Scientist',
            company: 'DataFlow Inc',
            location: 'New York, NY',
            salary: '$120k - $160k',
            match: 72,
            requiredSkills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
            description: 'Analyze large datasets to drive business insights...'
          },
          {
            id: 3,
            title: 'Full Stack Developer',
            company: 'StartupX',
            location: 'Austin, TX',
            salary: '$100k - $140k',
            match: 78,
            requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
            description: 'Work on both frontend and backend of our platform...'
          }
        ]
      });
      setLoading(false);
    }, 1500);
  }, []);

  const handleJobClick = (job) => {
    setSelectedJob(job);
  };

  const handleLearningPath = () => {
    window.open('https://vision-track.vercel.app/', '_blank');
  };

  const skillGapData = analytics?.userSkillGaps?.map(skill => ({
    name: skill.skill,
    importance: skill.importance,
    current: skill.userLevel,
    gap: skill.importance - skill.userLevel
  })) || [];

  if (loading) {
    return <LoadingSpinner />;
  }

  // Redirect to onboarding if user hasn't completed profile
  if (!user?.profile) {
    navigate('/onboarding');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="w-8 h-8 text-blue-600" />
                <span className="text-2xl font-bold text-gray-900">CareerAI</span>
              </div>
              <div className="hidden md:block text-gray-600">
                Welcome back, {user.profile.full_name}!
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <User className="w-5 h-5" />
                <span>Profile</span>
              </button>
              <button
                onClick={signOut}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Career Dashboard</h1>
          <p className="text-gray-600">
            AI-powered insights to accelerate your career growth
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Career Match Score</p>
                <p className="text-2xl font-bold text-blue-600">85%</p>
              </div>
              <Target className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-sm text-green-600 mt-2">↑ 12% from last month</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Skills Acquired</p>
                <p className="text-2xl font-bold text-purple-600">{user.profile.skills?.length || 0}</p>
              </div>
              <Award className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-sm text-green-600 mt-2">↑ 3 new this month</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Job Matches</p>
                <p className="text-2xl font-bold text-green-600">24</p>
              </div>
              <Briefcase className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-green-600 mt-2">↑ 6 new matches</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Learning Hours</p>
                <p className="text-2xl font-bold text-orange-600">47</p>
              </div>
              <BookOpen className="w-8 h-8 text-orange-600" />
            </div>
            <p className="text-sm text-green-600 mt-2">↑ 12hrs this week</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trending Skills Chart */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Most Valuable Skills in Market</h2>
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            
            <div className="space-y-4">
              {analytics.trendingSkills.map((skill, index) => (
                <div key={skill.skill} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900">{skill.skill}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${skill.demand}%` }}
                      />
                    </div>
                    <span className="text-sm text-green-600 flex items-center">
                      <ArrowUp className="w-4 h-4" />
                      {skill.change}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Gap Analysis */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Your Skill Gaps</h2>
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={skillGapData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="importance" fill="#8884d8" name="Required Level" />
                <Bar dataKey="current" fill="#82ca9d" name="Current Level" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommended Jobs */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Personalized Job Recommendations</h2>
            <Users className="w-6 h-6 text-green-600" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analytics.recommendedJobs.map((job) => (
              <div 
                key={job.id}
                onClick={() => handleJobClick(job)}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all duration-300 cursor-pointer hover:border-blue-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{job.title}</h3>
                    <p className="text-gray-600 mb-2">{job.company}</p>
                    <p className="text-sm text-gray-500">{job.location}</p>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                      job.match >= 80 ? 'bg-green-100 text-green-800' :
                      job.match >= 70 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {job.match}% Match
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4">{job.description}</p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.requiredSkills.slice(0, 3).map((skill) => (
                    <span 
                      key={skill}
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.requiredSkills.length > 3 && (
                    <span className="text-gray-500 text-xs">+{job.requiredSkills.length - 3} more</span>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-bold text-green-600">{job.salary}</span>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Resources */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recommended Learning Path</h2>
            <BookOpen className="w-6 h-6 text-orange-600" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-bold text-gray-900 mb-2">Machine Learning Fundamentals</h3>
              <p className="text-gray-600 text-sm mb-4">Master the basics of ML algorithms and data preprocessing</p>
              <div className="flex items-center justify-between">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">Beginner</span>
                <button 
                  onClick={handleLearningPath}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                >
                  Start Learning <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-bold text-gray-900 mb-2">Cloud Architecture</h3>
              <p className="text-gray-600 text-sm mb-4">Learn to design scalable cloud solutions</p>
              <div className="flex items-center justify-between">
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Intermediate</span>
                <button 
                  onClick={handleLearningPath}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                >
                  Start Learning <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <h3 className="font-bold text-gray-900 mb-2">Advanced React Patterns</h3>
              <p className="text-gray-600 text-sm mb-4">Build complex UIs with advanced React techniques</p>
              <div className="flex items-center justify-between">
                <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">Advanced</span>
                <button 
                  onClick={handleLearningPath}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                >
                  Start Learning <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h2>
                  <p className="text-lg text-gray-600 mb-1">{selectedJob.company}</p>
                  <p className="text-gray-500">{selectedJob.location}</p>
                </div>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className={`px-4 py-2 rounded-full font-bold ${
                  selectedJob.match >= 80 ? 'bg-green-100 text-green-800' :
                  selectedJob.match >= 70 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {selectedJob.match}% Match Score
                </div>
                <div className="font-bold text-green-600 text-lg">{selectedJob.salary}</div>
              </div>
              
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Job Description</h3>
                <p className="text-gray-600 leading-relaxed">{selectedJob.description}</p>
              </div>
              
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.requiredSkills.map((skill) => {
                    const hasSkill = user.profile.skills?.includes(skill);
                    return (
                      <span 
                        key={skill}
                        className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${
                          hasSkill ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {hasSkill && <CheckCircle className="w-4 h-4" />}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>
              
              <div>
                <h3 className="font-bold text-gray-900 mb-3">Personalized Learning Path</h3>
                <p className="text-gray-600 mb-4">
                  Based on your current skills and this job's requirements, here's what we recommend:
                </p>
                <button
                  onClick={handleLearningPath}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                >
                  View Learning Path <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
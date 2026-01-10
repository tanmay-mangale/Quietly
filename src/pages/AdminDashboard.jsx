import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, limit, updateDoc, doc } from 'firebase/firestore';
import {
  Box, Card, CardContent, Typography, Chip, LinearProgress, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Select, MenuItem, FormControl, InputLabel, Tabs, Tab, Grid, Paper, CircularProgress
} from '@mui/material';
import {
  TrendingUp, CheckCircle, Schedule, Close, Warning, LocalFireDepartment,
  Analytics, KeyboardArrowDown, Wifi, Restaurant,
  CleaningServices, Security, School, Psychology, Report
} from '@mui/icons-material';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer } from 'recharts';
import './AdminDashboard.css';

// ==========================================
// PRIORITY CALCULATION & COLOR SYSTEM
// ==========================================
const calculatePriority = (issue) => {
  let score = 0;
  score += (issue.severity || 3) * 10;
  score += Math.min(issue.reports || 1, 10) * 3;
  score += Math.min(issue.trendingScore || 1, 10) * 2;
  const ageInDays = issue.createdAt 
    ? (Date.now() - issue.createdAt.toMillis()) / (1000 * 60 * 60 * 24) : 0;
  score -= Math.min(ageInDays * 2, 20);
  return Math.max(0, Math.min(100, score));
};

const getPriorityLevel = (score) => {
  if (score >= 80) return { level: 'CRITICAL', color: '#ef4444', bg: '#fee2e2' };
  if (score >= 60) return { level: 'HIGH', color: '#f97316', bg: '#ffedd5' };
  if (score >= 40) return { level: 'MEDIUM', color: '#eab308', bg: '#fef9c3' };
  return { level: 'LOW', color: '#10b981', bg: '#d1fae5' };
};

const categoryIcons = {
  'Internet/WiFi': <Wifi />,
  'Food/Mess': <Restaurant />,
  'Cleanliness': <CleaningServices />,
  'Safety': <Security />,
  'Academics': <School />,
  'Mental Health': <Psychology />,
  'Harassment': <Report />,
  'Infrastructure': <Warning />
};

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const q = query(collection(db, 'issues'), where('status', '==', 'open'), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const issuesData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          priority: calculatePriority(data),
          priorityInfo: getPriorityLevel(calculatePriority(data)),
          createdAt: data.createdAt?.toDate(),
          lastUpdated: data.lastUpdated?.toDate()
        };
      });
      setIssues(issuesData);
      calculateStats(issuesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const calculateStats = (issuesData) => {
    const bySeverity = issuesData.reduce((acc, issue) => {
      acc[issue.priorityInfo.level] = (acc[issue.priorityInfo.level] || 0) + 1;
      return acc;
    }, {});

    const byCategory = issuesData.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {});

    const trendingData = issuesData
      .sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0))
      .slice(0, 7)
      .map(issue => ({ name: issue.title.substring(0, 20) + '...', reports: issue.reports }));

    setStats({
      total: issuesData.length,
      totalReports: issuesData.reduce((sum, issue) => sum + (issue.reports || 0), 0),
      critical: bySeverity.CRITICAL || 0,
      high: bySeverity.HIGH || 0,
      medium: bySeverity.MEDIUM || 0,
      low: bySeverity.LOW || 0,
      byCategory,
      trendingData
    });
  };

  const getFilteredIssues = () => {
    let filtered = issues;
    if (filterCategory !== 'all') filtered = filtered.filter(i => i.category === filterCategory);
    if (selectedTab === 1) filtered = filtered.filter(i => i.priorityInfo.level === 'CRITICAL' || i.priorityInfo.level === 'HIGH');
    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority') return b.priority - a.priority;
      if (sortBy === 'reports') return (b.reports || 0) - (a.reports || 0);
      if (sortBy === 'recent') return (b.lastUpdated || 0) - (a.lastUpdated || 0);
      return 0;
    });
  };

  const handleStatusUpdate = async (issueId, newStatus) => {
    try {
      await updateDoc(doc(db, 'issues', issueId), { status: newStatus, resolvedAt: newStatus === 'resolved' ? new Date() : null });
      setSelectedIssue(null);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const filteredIssues = getFilteredIssues();

  if (loading) {
    return (
      <Box className="simple-loading-container">
        <Box className="simple-loading-content">
          {/* Circular Spinner */}
          <Box className="simple-loading-spinner">
            <CircularProgress 
              size={80} 
              thickness={4}
              sx={{
                color: '#667eea',
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                }
              }}
            />
          </Box>
          
          {/* Logo Icon */}
          {/* <Box className="simple-loading-icon">
            <Analytics sx={{ fontSize: 40, color: '#667eea' }} />
          </Box> */}

          {/* Text */}
          <Typography variant="h6" className="simple-loading-title">
            Loading Dashboard
          </Typography>
          <Typography variant="body2" className="simple-loading-subtitle">
            Please wait...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="dashboard-container">
      <Box className="dashboard-header">
        <Box className="header-content">
          <Box className="header-left">
            <Box className="header-icon"><Analytics /></Box>
            <Box>
              <Typography variant="h5" className="header-title">Campus Issues Dashboard</Typography>
              <Typography variant="body2" className="header-subtitle">Real-time monitoring & analytics</Typography>
            </Box>
          </Box>
          <Box className="header-right">
            <Chip label={`${stats.total} Active Issues`} color="primary" variant="outlined" />
            <Chip label={`${stats.totalReports} Reports`} color="secondary" variant="outlined" style={{ marginLeft: 10 }} />
          </Box>
        </Box>
      </Box>

      <Box className="dashboard-main">
        <Grid container spacing={3} style={{ marginBottom: 30 }}>
          {[
            { key: 'critical', title: 'Critical Priority', color: '#ef4444', Icon: LocalFireDepartment },
            { key: 'high', title: 'High Priority', color: '#f97316', Icon: Warning },
            { key: 'medium', title: 'Medium Priority', color: '#eab308', Icon: Schedule },
            { key: 'low', title: 'Low Priority', color: '#10b981', Icon: CheckCircle }
          ].map(({ key, title, color, Icon }) => (
            <Grid item xs={12} sm={6} md={3} key={key}>
              <Card className={`stat-card stat-card-${key}`}>
                <CardContent>
                  <Box className="stat-card-header">
                    <Icon style={{ fontSize: 40, opacity: 0.8 }} />
                    <Typography variant="h3" className="stat-card-number">{stats[key]}</Typography>
                  </Box>
                  <Typography variant="body2" style={{ opacity: 0.9, marginBottom: 10 }}>{title}</Typography>
                  <LinearProgress variant="determinate" value={(stats[key] / stats.total) * 100} className="stat-card-progress" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3} style={{ marginBottom: 30 }}>
          <Grid item xs={12} md={6}>
            <Card className="chart-card">
              <CardContent>
                <Typography variant="h6" className="chart-title">
                  <Analytics style={{ marginRight: 8, color: '#2563eb' }} />Issues by Category
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(stats.byCategory || {}).map(([name, value]) => ({ name, value }))}
                      cx="50%" cy="50%" labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100} dataKey="value"
                    >
                      {Object.keys(stats.byCategory || {}).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'][index % 6]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card className="chart-card">
              <CardContent>
                <Typography variant="h6" className="chart-title">
                  <TrendingUp style={{ marginRight: 8, color: '#f97316' }} />Trending Issues
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats.trendingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <ChartTooltip />
                    <Bar dataKey="reports" fill="#f97316" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Card style={{ marginBottom: 30 }}>
          <Box style={{ borderBottom: '1px solid #e2e8f0' }}>
            <Tabs value={selectedTab} onChange={(e, v) => setSelectedTab(v)}>
              <Tab label="All Issues" />
              <Tab label="Urgent Only" />
            </Tabs>
          </Box>
          <Box className="filters-container">
            <FormControl size="small" style={{ minWidth: 200 }}>
              <InputLabel>Category</InputLabel>
              <Select value={filterCategory} label="Category" onChange={(e) => setFilterCategory(e.target.value)}>
                <MenuItem value="all">All Categories</MenuItem>
                {Object.keys(stats.byCategory || {}).map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" style={{ minWidth: 200, marginLeft: 15 }}>
              <InputLabel>Sort By</InputLabel>
              <Select value={sortBy} label="Sort By" onChange={(e) => setSortBy(e.target.value)}>
                <MenuItem value="priority">Priority Score</MenuItem>
                <MenuItem value="reports">Most Reported</MenuItem>
                <MenuItem value="recent">Most Recent</MenuItem>
              </Select>
            </FormControl>
            <Chip label={`${filteredIssues.length} issues`} color="primary" variant="outlined" style={{ marginLeft: 15 }} />
          </Box>
        </Card>

        <Box className="issues-list">
          {filteredIssues.map((issue, index) => (
            <Card key={issue.id} className="issue-card"
              style={{ borderLeft: `6px solid ${issue.priorityInfo.color}`, backgroundColor: index % 2 === 0 ? 'white' : '#fafafa' }}
              onClick={() => setSelectedIssue(issue)}>
              <CardContent>
                <Box className="issue-card-content">
                  <Box className="issue-card-left">
                    <Box className="priority-badge" style={{ backgroundColor: issue.priorityInfo.bg, color: issue.priorityInfo.color }}>
                      {issue.priority.toFixed(0)}
                    </Box>
                    <Box style={{ flex: 1 }}>
                      <Box className="issue-chips">
                        <Chip label={issue.priorityInfo.level} size="small" style={{ backgroundColor: issue.priorityInfo.color, color: 'white', fontWeight: 'bold' }} />
                        <Chip icon={categoryIcons[issue.category]} label={issue.category} size="small" variant="outlined" style={{ marginLeft: 8 }} />
                        <Chip label={`📍 ${issue.location}`} size="small" variant="outlined" style={{ marginLeft: 8 }} />
                        <Chip label={`${issue.reports} reports`} size="small" color="primary" variant="outlined" style={{ marginLeft: 8 }} />
                      </Box>
                      <Typography variant="h6" className="issue-title">{issue.title}</Typography>
                      <Typography variant="body2" className="issue-description">{issue.description}</Typography>
                      <Box className="issue-meta">
                        <span>Severity: {issue.severity}/5</span><span>•</span>
                        <span>Trending: {issue.trendingScore}</span><span>•</span>
                        <span>{issue.lastUpdated ? `Updated ${Math.floor((Date.now() - issue.lastUpdated) / 60000)}m ago` : 'Just now'}</span>
                      </Box>
                    </Box>
                  </Box>
                  <IconButton><KeyboardArrowDown /></IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
          {filteredIssues.length === 0 && (
            <Card className="no-issues-card">
              <CardContent style={{ textAlign: 'center', padding: 60 }}>
                <Typography variant="h6" style={{ color: '#94a3b8' }}>No issues found</Typography>
                <Typography variant="body2" style={{ color: '#94a3b8' }}>Try adjusting your filters</Typography>
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>

      <Dialog open={!!selectedIssue} onClose={() => setSelectedIssue(null)} maxWidth="md" fullWidth>
        {selectedIssue && (
          <>
            <DialogTitle className="dialog-title">
              <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h6" style={{ fontWeight: 'bold' }}>Issue Details</Typography>
                <IconButton onClick={() => setSelectedIssue(null)} style={{ color: 'white' }}><Close /></IconButton>
              </Box>
            </DialogTitle>
            <DialogContent style={{ marginTop: 20 }}>
              <Box className="dialog-priority" style={{ backgroundColor: selectedIssue.priorityInfo.bg }}>
                <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography style={{ fontWeight: 'bold', color: selectedIssue.priorityInfo.color }}>
                    Priority Score: {selectedIssue.priority.toFixed(0)}/100
                  </Typography>
                  <Chip label={selectedIssue.priorityInfo.level} style={{ backgroundColor: selectedIssue.priorityInfo.color, color: 'white', fontWeight: 'bold' }} />
                </Box>
                <LinearProgress variant="determinate" value={selectedIssue.priority} style={{ marginTop: 10, height: 8, borderRadius: 4 }}
                  sx={{ backgroundColor: 'rgba(255,255,255,0.3)', '& .MuiLinearProgress-bar': { backgroundColor: selectedIssue.priorityInfo.color } }} />
              </Box>
              <Box style={{ marginTop: 20 }}>
                <Typography variant="h6" style={{ fontWeight: 'bold', marginBottom: 10 }}>{selectedIssue.title}</Typography>
                <Typography variant="body1" style={{ color: '#64748b', marginBottom: 20 }}>{selectedIssue.description}</Typography>
              </Box>
              <Grid container spacing={2}>
                {[
                  ['Category', selectedIssue.category],
                  ['Location', selectedIssue.location],
                  ['Reports', selectedIssue.reports],
                  ['Severity', `${selectedIssue.severity}/5`]
                ].map(([label, value], i) => (
                  <Grid item xs={6} key={i}>
                    <Paper style={{ padding: 15, backgroundColor: '#f8fafc' }}>
                      <Typography variant="caption" style={{ color: '#64748b' }}>{label}</Typography>
                      <Typography variant="body1" style={{ fontWeight: 600 }}>{value}</Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
              {selectedIssue.relatedDescriptions && selectedIssue.relatedDescriptions.length > 1 && (
                <Box style={{ marginTop: 20 }}>
                  <Typography variant="subtitle2" style={{ fontWeight: 'bold', marginBottom: 10 }}>
                    Related Reports ({selectedIssue.relatedDescriptions.length})
                  </Typography>
                  <Box className="related-reports">
                    {selectedIssue.relatedDescriptions.map((desc, i) => (
                      <Paper key={i} style={{ padding: 15, backgroundColor: '#f8fafc', marginBottom: 10 }}>
                        <Typography variant="body2" style={{ color: '#64748b' }}>{i + 1}. {desc}</Typography>
                      </Paper>
                    ))}
                  </Box>
                </Box>
              )}
            </DialogContent>
            <DialogActions style={{ padding: 20, backgroundColor: '#f8fafc' }}>
              <Button variant="outlined" onClick={() => setSelectedIssue(null)}>Close</Button>
              <Button variant="contained" color="success" onClick={() => handleStatusUpdate(selectedIssue.id, 'in-progress')}>Mark In Progress</Button>
              <Button variant="contained" color="primary" onClick={() => handleStatusUpdate(selectedIssue.id, 'resolved')}>Mark Resolved</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
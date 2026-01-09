import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const fetchIssues = async () => {
      const snapshot = await getDocs(collection(db, "issues"));
      const data = snapshot.docs.map(doc => doc.data());
      setIssues(data);
    };

    fetchIssues();
  }, []);

  // ---------------------------
  // Derived dashboard data
  // ---------------------------

  const totalReports = issues.reduce(
    (sum, issue) => sum + issue.reports,
    0
  );

  const issueTitles = issues.map(i => i.title);
  const reportCounts = issues.map(i => i.reports);
  const severityScores = issues.map(i => i.severity);

  // Category aggregation
  const categoryMap = {};
  issues.forEach(i => {
    categoryMap[i.category] =
      (categoryMap[i.category] || 0) + i.reports;
  });

  const categoryLabels = Object.keys(categoryMap);
  const categoryValues = Object.values(categoryMap);

  // ---------------------------
  // UI
  // ---------------------------

  return (
    <Box sx={{ p: 4, background: "#f5f7fb", minHeight: "100vh" }}>
      {/* Header */}
      <Typography variant="h4" fontWeight={700} mb={1}>
        Campus Issue Dashboard
      </Typography>

      <Typography color="text.secondary" mb={4}>
        Aggregated, AI-processed student reports
      </Typography>

      {/* Top cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                Total Issues
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                {issues.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                Total Reports
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                {totalReports}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">
                Avg Severity
              </Typography>
              <Typography variant="h3" fontWeight={700}>
                {issues.length
                  ? (
                      severityScores.reduce((a, b) => a + b, 0) /
                      issues.length
                    ).toFixed(1)
                  : 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={4}>
        {/* Reports per issue */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Reports by Issue
              </Typography>

              <BarChart
                xAxis={[{ scaleType: "band", data: issueTitles }]}
                series={[{ data: reportCounts }]}
                height={300}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Severity per issue */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Severity Distribution
              </Typography>

              <BarChart
                xAxis={[{ scaleType: "band", data: issueTitles }]}
                series={[{ data: severityScores }]}
                height={300}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Category breakdown */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Issue Type Breakdown
              </Typography>

              <BarChart
                xAxis={[{ scaleType: "band", data: categoryLabels }]}
                series={[{ data: categoryValues }]}
                height={320}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

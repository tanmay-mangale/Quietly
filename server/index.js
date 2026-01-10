// --------------------
// GEMINI AI PROCESSING SYSTEM FOR GDG HACKATHON
// Uses Google Generative AI (Gemini)
// FIXED MODEL VERSION
// --------------------

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --------------------
// EXPRESS SETUP
// --------------------
const app = express();
app.use(cors());
app.use(express.json());

// --------------------
// FIREBASE ADMIN SETUP
// --------------------
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// --------------------
// GEMINI SETUP - FIXED MODEL NAME
// --------------------
console.log("🔑 Gemini API Key exists:", !!process.env.GEMINI_API_KEY);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// FIXED: Use correct model name for stable API
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",  // Changed from "gemini-1.5-flash"
});

// Alternative models you can try if this doesn't work:
// model: "gemini-pro"
// model: "gemini-1.5-pro-latest"
// model: "gemini-1.5-flash-001"

// --------------------
// RATE LIMITING
// --------------------
const rateLimitStore = new Map();

function checkRateLimit(anonymousId) {
  const now = Date.now();
  const userActivity = rateLimitStore.get(anonymousId) || { count: 0, firstReport: now };
  
  if (now - userActivity.firstReport > 3600000) {
    userActivity.count = 0;
    userActivity.firstReport = now;
  }
  
  userActivity.count++;
  rateLimitStore.set(anonymousId, userActivity);
  
  return userActivity.count <= 5;
}

// --------------------
// GEMINI AI PROCESSING
// --------------------
async function aiProcessComplaint(description, location, category) {
  console.log("🧠 Gemini AI Processing:", { description, location, category });

  const prompt = `You are an AI moderator for a campus issue reporting system.
Analyze this student complaint and return a JSON response.

COMPLAINT:
Description: "${description}"
Location: "${location || "Not specified"}"
Category: "${category || "Not specified"}"

VALIDATION RULES:
❌ REJECT if: fictional (aliens, ghosts), spam/jokes ("test", "lol"), purely vague ("college bad"), abusive language
✅ ACCEPT if: real campus issues (WiFi, food, cleanliness, safety, infrastructure, harassment)

ANALYZE:
1. Is this valid and actionable?
2. Is it abusive?
3. Is it sensitive (harassment/safety)?
4. Create a professional title (max 60 chars)
5. Assign severity:
   - 5: Safety/harassment/emergency
   - 4: Health hazard
   - 3: Major inconvenience (WiFi, infrastructure)
   - 2: Minor issues
   - 1: Suggestions
6. Categorize: Infrastructure | Internet/WiFi | Cleanliness | Food/Mess | Safety | Academics | Harassment | Mental Health | Other
7. Confidence score (0.0-1.0)

Return ONLY this JSON (no markdown, no explanation):
{
  "valid": true,
  "isAbusive": false,
  "isSensitive": false,
  "issueTitle": "Professional Title Here",
  "severity": 3,
  "category": "Category",
  "confidence": 0.9,
  "reasoning": "Brief reason",
  "rejectionReason": ""
}

EXAMPLES:
Input: "aliens in hostel" → {"valid": false, "rejectionReason": "Fictional content"}
Input: "mess food smells bad" → {"valid": true, "issueTitle": "Food Quality Issues in Mess", "severity": 3, "category": "Food/Mess", "confidence": 0.9}
Input: "test" → {"valid": false, "rejectionReason": "Test submission"}`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    
    console.log("🧠 Gemini Response:", text);

    // Clean and parse
    const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleanText);
    
    console.log("✅ Parsed Result:", parsed);

    // Extra validation
    if (parsed.valid && parsed.confidence < 0.4) {
      parsed.valid = false;
      parsed.rejectionReason = "Unclear complaint";
    }

    return parsed;
  } catch (error) {
    console.error("❌ Gemini Error:", error.message);
    console.error("💡 Trying fallback processing...");
    
    // Rule-based fallback if Gemini fails
    return ruleBased_Fallback(description);
  }
}

// Fallback if Gemini fails
function ruleBased_Fallback(description) {
  console.log("🔄 Using rule-based fallback");
  const desc = description.toLowerCase();
  
  // Basic spam detection
  if (desc.length < 10 || ['test', 'hello', 'lol'].some(w => desc === w)) {
    return { valid: false, rejectionReason: "Invalid submission" };
  }
  
  if (['alien', 'ghost'].some(w => desc.includes(w))) {
    return { valid: false, rejectionReason: "Fictional content" };
  }
  
  // Accept and categorize
  let category = "Other";
  let severity = 3;
  
  if (desc.match(/wifi|internet/)) category = "Internet/WiFi";
  if (desc.match(/food|mess/)) category = "Food/Mess";
  if (desc.match(/clean|dirty/)) category = "Cleanliness";
  if (desc.match(/harass|unsafe/)) { category = "Safety"; severity = 5; }
  
  return {
    valid: true,
    isAbusive: false,
    isSensitive: severity === 5,
    issueTitle: description.substring(0, 50),
    severity,
    category,
    confidence: 0.7,
    reasoning: "Fallback processing"
  };
}

// --------------------
// IMPROVED: FIND SIMILAR ISSUES (WITH GEMINI)
// --------------------
async function findSimilarIssue(issueTitle, category, location, description) {
  try {
    console.log("🔍 Searching for similar issues...");
    
    // FIXED: Remove orderBy to avoid composite index requirement
    // Fetch more issues for better matching
    // Don't filter by exact location - let Gemini AI decide if locations are similar
    const issuesSnapshot = await db.collection("issues")
      .where("status", "==", "open")
      .where("category", "==", category) // Match same category first
      .limit(50) // Increased limit
      .get();

    if (issuesSnapshot.empty) {
      console.log("📭 No existing issues found in this category");
      return null;
    }

    const existingIssues = issuesSnapshot.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title,
      location: doc.data().location,
      description: doc.data().description || "",
      data: doc.data()
    }));

    console.log(`📊 Found ${existingIssues.length} existing issues to compare`);

    // IMPROVED: Better Gemini prompt with more context
    const prompt = `You are clustering similar campus issues. Compare the NEW issue against EXISTING issues.

NEW ISSUE:
Title: "${issueTitle}"
Description: "${description}"
Location: "${location}"

EXISTING ISSUES:
${existingIssues.map((issue, i) => `${i + 1}. "${issue.title}" (Location: ${issue.location})`).join('\n')}

MATCHING RULES:
- Same core problem = MATCH (e.g., "WiFi not working" = "Internet down" = "No WiFi connection")
- Similar/same location + same issue type = MATCH
  * "Hostel" = "Hostel A" = "A Block Hostel" (all same building)
  * "Library" = "Main Library" (same place)
  * "Mess" = "Main Mess" = "Dining Hall" (same facility)
- Different wording but identical issue = MATCH
- Minor vs major version of same problem = MATCH
- If locations are clearly the same building/area, consider them a match

Return ONLY this JSON:
{
  "matchFound": true,
  "matchIndex": 3,
  "confidence": 0.95,
  "reason": "Both report WiFi issues in same building"
}

OR if no match:
{
  "matchFound": false,
  "confidence": 0.0,
  "reason": "This is a unique issue"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json\n?|\n?```/g, '').trim();
    
    console.log("🤖 Gemini similarity response:", text);
    
    const similarity = JSON.parse(text);

    // IMPROVED: Check confidence threshold
    if (similarity.matchFound && similarity.matchIndex && similarity.confidence > 0.7) {
      const matchIndex = similarity.matchIndex - 1;
      
      if (matchIndex >= 0 && matchIndex < existingIssues.length) {
        const match = existingIssues[matchIndex];
        console.log(`✅ MATCH FOUND: "${match.title}" (Confidence: ${similarity.confidence})`);
        console.log(`   Reason: ${similarity.reason}`);
        return { 
          id: match.id, 
          data: match.data,
          confidence: similarity.confidence,
          reason: similarity.reason
        };
      }
    }

    console.log("❌ No similar issue found");
    return null;
    
  } catch (error) {
    console.error("❌ Similarity check failed:", error.message);
    
    // ADDED: Fallback to basic string matching
    return fallbackSimilarityCheck(issueTitle, category, location);
  }
}

// --------------------
// NEW: FALLBACK SIMILARITY CHECK
// --------------------
async function fallbackSimilarityCheck(issueTitle, category, location) {
  try {
    console.log("🔄 Using fallback similarity check...");
    
    const issuesSnapshot = await db.collection("issues")
      .where("status", "==", "open")
      .where("category", "==", category)
      .limit(50)
      .get();

    if (issuesSnapshot.empty) return null;

    const titleLower = issueTitle.toLowerCase();
    const keywords = titleLower.split(/\s+/).filter(word => word.length > 3);

    for (const doc of issuesSnapshot.docs) {
      const existingTitle = doc.data().title.toLowerCase();
      const existingLocation = doc.data().location;
      
      // Check location match + keyword overlap
      if (existingLocation === location || existingLocation.includes(location) || location.includes(existingLocation)) {
        const matchedKeywords = keywords.filter(kw => existingTitle.includes(kw));
        const similarity = matchedKeywords.length / keywords.length;
        
        if (similarity > 0.5) { // 50% keyword overlap
          console.log(`✅ Fallback match found: "${doc.data().title}" (Similarity: ${similarity.toFixed(2)})`);
          return { id: doc.id, data: doc.data() };
        }
      }
    }

    return null;
  } catch (error) {
    console.error("❌ Fallback similarity failed:", error);
    return null;
  }
}

// --------------------
// API: PROCESS COMPLAINT
// --------------------
app.post("/process-complaint", async (req, res) => {
  const { description, location, category, anonymousId } = req.body;

  if (!anonymousId) {
    return res.status(400).json({ error: "Missing anonymous ID" });
  }

  if (!description || description.trim().length < 10) {
    return res.status(400).json({ 
      error: "Please provide a detailed description (at least 10 characters)" 
    });
  }

  if (!checkRateLimit(anonymousId)) {
    return res.status(429).json({ 
      error: "Too many reports. Please wait before submitting again." 
    });
  }

  // Gemini AI Processing
  const aiResult = await aiProcessComplaint(description, location, category);

  if (aiResult.isAbusive) {
    return res.status(400).json({ 
      error: "Your report contains inappropriate content." 
    });
  }

  if (!aiResult.valid) {
    return res.status(400).json({ 
      error: aiResult.rejectionReason || "Invalid complaint"
    });
  }

  if (aiResult.confidence < 0.4) {
    return res.status(400).json({ 
      error: "Please provide more specific details about the issue." 
    });
  }

  try {
    // Handle sensitive issues
    if (aiResult.isSensitive) {
      await db.collection("sensitive_issues").add({
        title: aiResult.issueTitle,
        category: aiResult.category,
        location: location || "Not specified",
        severity: aiResult.severity,
        description: description,
        status: "pending_review",
        needsUrgentAttention: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        processedBy: "Gemini AI"
      });

      return res.json({ 
        success: true, 
        message: "Your report has been received and will be handled with priority." 
      });
    }

    // IMPROVED: Check for similar issues with description
    const similarIssue = await findSimilarIssue(
      aiResult.issueTitle, 
      aiResult.category, 
      location || "Unknown",
      description
    );

    if (similarIssue) {
      console.log(`🔗 Merging with existing issue: ${similarIssue.id}`);
      
      await db.collection("issues").doc(similarIssue.id).update({
        reports: admin.firestore.FieldValue.increment(1),
        severity: Math.max(similarIssue.data.severity, aiResult.severity),
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        trendingScore: admin.firestore.FieldValue.increment(2), // Increased for trending
        // Store the original descriptions for transparency
        relatedDescriptions: admin.firestore.FieldValue.arrayUnion(description)
      });

      return res.json({ 
        success: true,
        message: "Your report has been added to an existing issue.",
        merged: true,
        issueId: similarIssue.id
      });
    }

    // Create new issue
    console.log("📝 Creating new issue...");
    
    const newIssueRef = await db.collection("issues").add({
      title: aiResult.issueTitle,
      category: aiResult.category,
      location: location || "Unknown",
      severity: aiResult.severity,
      description: description, // ADDED: Store original description
      reports: 1,
      status: "open",
      confidence: aiResult.confidence,
      trendingScore: 1,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
      aiAnalysis: aiResult.reasoning,
      processedBy: "Gemini AI",
      relatedDescriptions: [description] // Track all related reports
    });

    console.log(`✅ New issue created: ${newIssueRef.id}`);

    return res.json({ 
      success: true,
      message: "Your report has been submitted successfully.",
      merged: false,
      issueId: newIssueRef.id
    });

  } catch (error) {
    console.error("💥 Database Error:", error);
    return res.status(500).json({ error: "Server error. Please try again." });
  }
});

// --------------------
// API: GET ADMIN DASHBOARD
// --------------------
app.get("/admin/issues", async (req, res) => {
  try {
    const issuesSnapshot = await db.collection("issues")
      .where("status", "==", "open")
      .limit(100) // Increased limit
      .get();

    // Sort in memory to avoid index issues
    const issues = issuesSnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        lastUpdated: doc.data().lastUpdated?.toDate()
      }))
      .sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));

    res.json({ issues });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

// --------------------
// NEW: DEBUG ENDPOINT
// --------------------
app.get("/debug/issues/:category", async (req, res) => {
  try {
    const { category } = req.params;
    
    const issuesSnapshot = await db.collection("issues")
      .where("category", "==", category)
      .where("status", "==", "open")
      .get();

    const issues = issuesSnapshot.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title,
      reports: doc.data().reports,
      location: doc.data().location,
      descriptions: doc.data().relatedDescriptions || []
    }));

    res.json({ category, count: issues.length, issues });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --------------------
// START SERVER
// --------------------
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log("✅ Gemini AI enabled (Google Generative AI)");
  console.log("✅ Rate limiting active");
  console.log("✅ IMPROVED semantic clustering with Gemini");
  console.log("✅ Fallback similarity matching");
  console.log("✅ Perfect for GDG Hackathon!");
});
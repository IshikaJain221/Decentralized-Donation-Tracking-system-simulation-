// server.js — same as before + NGO rating system and rating-based approval

import express from "express";
import fs from "fs";
import cors from "cors";
import bodyParser from "body-parser";
import nodemailer from "nodemailer";
import crypto from "crypto";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("./"));

function loadData(file) {
  if (!fs.existsSync(file)) return [];
  const content = fs.readFileSync(file, "utf8").trim();
  return content ? JSON.parse(content) : [];
}
function saveData(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const otps = {};
const testAccount = await nodemailer.createTestAccount();
const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  secure: false,
  auth: { user: testAccount.user, pass: testAccount.pass },
});
console.log(`📧 Ethereal user: ${testAccount.user}`);

app.get("/", (req, res) => res.sendFile(process.cwd() + "/index.html"));

// ===== Donor Registration (same) =====
app.post("/api/register", async (req, res) => {
  const { aadhaar, email } = req.body;
  if (!aadhaar || !email)
    return res.status(400).json({ message: "Missing fields" });
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  otps[email] = { code, expires: Date.now() + 5 * 60 * 1000 };
  try {
    const info = await transporter.sendMail({
      from: "Donation <no-reply@donations.org>",
      to: email,
      subject: "Your OTP",
      text: `Your OTP is ${code}`,
    });
    console.log("📨 OTP:", nodemailer.getTestMessageUrl(info));
    res.json({ message: "OTP sent successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP." });
  }
});

app.post("/api/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  const record = otps[email];
  if (!record) return res.status(400).json({ message: "No OTP found." });
  if (Date.now() > record.expires)
    return res.status(400).json({ message: "OTP expired." });
  if (record.code !== otp)
    return res.status(400).json({ message: "Invalid OTP." });
  delete otps[email];
  res.json({ message: "OTP verified successfully!" });
});

app.post("/api/donor/register-pending", (req, res) => {
  const { aadhaar, email } = req.body;
  const donors = loadData("donors.json");
  if (donors.find((d) => d.email === email))
    return res.status(400).json({ message: "Donor already registered" });
  donors.push({ aadhaar, email, status: "pending", hash: "" });
  saveData("donors.json", donors);
  res.json({ message: "Donor registration pending admin approval." });
});

app.post("/api/donor/login", (req, res) => {
  const { aadhaar, email, hash } = req.body;
  const donors = loadData("donors.json");
  const donor = donors.find((d) => d.aadhaar === aadhaar && d.email === email);
  if (!donor)
    return res.status(404).json({ message: "Donor not found. Please register." });
  if (donor.status !== "approved")
    return res.status(403).json({ message: "Donor not approved by admin." });
  donor.hash = hash || donor.hash || "0x" + Math.random().toString(16).substr(2, 40);
  saveData("donors.json", donors);
  res.json({ message: "Login successful!", donor });
});

// ===== NGO Registration (with link & simulated rating) =====
app.post("/api/ngo/register", (req, res) => {
  const { name, email, tan, description, link } = req.body;
  if (!name || !email || !tan)
    return res.status(400).json({ message: "Missing fields" });

  const ngos = loadData("ngos.json");
  if (ngos.find((n) => n.email === email))
    return res.status(400).json({ message: "NGO already registered" });

  // Simulate rating based on link keyword
  let rating = 3;
  if (link?.includes("good")) rating = 5;
  else if (link?.includes("average")) rating = 3;
  else if (link?.includes("low")) rating = 2;

  ngos.push({
    name,
    email,
    tan,
    description: description || "No description provided",
    status: "pending",
    link: link || "Not provided",
    rating,
  });
  saveData("ngos.json", ngos);
  res.json({ message: "NGO registration pending admin approval." });
});

app.post("/api/ngo/login", (req, res) => {
  const { email, tan } = req.body;
  const ngos = loadData("ngos.json");
  const ngo = ngos.find((n) => n.email === email && n.tan === tan);
  if (!ngo) return res.status(404).json({ message: "NGO not found." });
  if (ngo.status !== "approved")
    return res.status(403).json({ message: "NGO not approved by admin." });
  res.json({ message: "Login successful!", ngo });
});

// ===== NGO Report =====
app.post("/api/ngo/report", (req, res) => {
  const { ngo, message } = req.body;
  if (!ngo || !message)
    return res.status(400).json({ message: "Missing NGO or message." });
  const reports = loadData("reports.json");
  reports.push({ ngo, message, time: Date.now(), approved: false });
  saveData("reports.json", reports);
  res.json({ message: "Report submitted successfully!" });
});

// ===== Admin =====
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "1234")
    return res.json({ token: "admin-token-123" });
  res.status(401).json({ message: "Invalid credentials" });
});

app.get("/api/admin/pending-donors", (req, res) => {
  const donors = loadData("donors.json");
  res.json(donors.filter((d) => d.status === "pending"));
});
app.post("/api/admin/approve", (req, res) => {
  const { email } = req.body;
  const donors = loadData("donors.json");
  const donor = donors.find((d) => d.email === email);
  if (!donor) return res.status(404).json({ message: "Donor not found" });
  donor.status = "approved";
  saveData("donors.json", donors);
  res.json({ message: "✅ Donor approved successfully!" });
});
app.post("/api/admin/reject", (req, res) => {
  const { email } = req.body;
  const donors = loadData("donors.json");
  const donor = donors.find((d) => d.email === email);
  donor.status = "rejected";
  saveData("donors.json", donors);
  res.json({ message: "❌ Donor rejected." });
});

// ===== NGO Approval (rating-based) =====
app.get("/api/admin/pending-ngos", (req, res) => {
  const ngos = loadData("ngos.json");
  res.json(ngos.filter((n) => n.status === "pending"));
});

app.post("/api/admin/approveNGO", (req, res) => {
  const { email } = req.body;
  const ngos = loadData("ngos.json");
  const ngo = ngos.find((n) => n.email === email);
  if (!ngo) return res.status(404).json({ message: "NGO not found" });

  if (ngo.rating < 3)
    return res
      .status(400)
      .json({ message: "NGO rating too low (<3). Cannot approve." });

  ngo.status = "approved";
  ngo.hash = ngo.hash || "0x" + Math.random().toString(16).substr(2, 40);
  saveData("ngos.json", ngos);
  res.json({ message: "✅ NGO approved successfully!" });
});

app.post("/api/admin/rejectNGO", (req, res) => {
  const { email } = req.body;
  const ngos = loadData("ngos.json");
  const ngo = ngos.find((n) => n.email === email);
  if (!ngo) return res.status(404).json({ message: "NGO not found" });
  ngo.status = "rejected";
  saveData("ngos.json", ngos);
  res.json({ message: "❌ NGO rejected." });
});

app.get("/api/admin/pending-reports", (req, res) => {
  const reports = loadData("reports.json");
  res.json(reports.filter((r) => !r.approved));
});
app.post("/api/admin/approve-report", (req, res) => {
  const { time } = req.body;
  const reports = loadData("reports.json");
  const report = reports.find((r) => r.time === time);
  if (!report) return res.status(404).json({ message: "Report not found" });
  report.approved = true;
  saveData("reports.json", reports);
  res.json({ message: "✅ Report approved successfully!" });
});

app.get("/api/messages", (req, res) => {
  const reports = loadData("reports.json");
  res.json(reports.filter((r) => r.approved));
});

// ===== Donations (same blockchain simulation) =====
app.post("/api/donate", (req, res) => {
  const { from, to, amount, reason } = req.body;
  if (!from || !to || !amount || !reason)
    return res.status(400).json({ success: false, error: "Missing fields" });
  let donations = loadData("donations.json");
  if (!Array.isArray(donations)) donations = [];
  const time = Date.now();
  const previousHash = donations.length ? donations[donations.length - 1].blockHash : "GENESIS";
  const blockData = `${from}${to}${amount}${reason}${time}${previousHash}`;
  const blockHash = crypto.createHash("sha256").update(blockData).digest("hex");
  donations.push({ from, to, amount, reason, time, previousHash, blockHash });
  saveData("donations.json", donations);
  res.json({ success: true, message: "Donation recorded immutably!" });
});

app.get("/api/donations", (req, res) => res.json(loadData("donations.json")));
app.get("/api/verify-chain", (req, res) => {
  const donations = loadData("donations.json");
  if (!Array.isArray(donations) || donations.length === 0)
    return res.json({ valid: true, message: "Empty chain." });
  for (let i = 1; i < donations.length; i++) {
    const prev = donations[i - 1];
    const curr = donations[i];
    const recalculated = crypto
      .createHash("sha256")
      .update(`${curr.from}${curr.to}${curr.amount}${curr.reason}${curr.time}${curr.previousHash}`)
      .digest("hex");
    if (curr.previousHash !== prev.blockHash || curr.blockHash !== recalculated)
      return res.json({ valid: false, message: `Chain broken at block ${i}` });
  }
  res.json({ valid: true, message: "✅ Blockchain verified, immutable." });
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));

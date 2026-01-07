import React, { useState } from "react";
import { CircleCheck } from 'lucide-react';

const ReportForm = () => {
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) return;

    const payload = {
      description,
      location,
      category,
      createdAt: new Date().toISOString(),
      processed: false,
    };

    try {
      setLoading(true);

      // 🔗 BACKEND CALL (replace later)
      console.log("Sending to backend:", payload);

      /*
      await fetch("YOUR_BACKEND_ENDPOINT", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      */

      setSubmitted(true);
      setDescription("");
      setLocation("");
      setCategory("");
    } catch (err) {
      console.error("Submission failed", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Success state
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md flex flex-col justify-center items-center gap-2 bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl text-center">
          <CircleCheck size={64}  className="text-sm" />
          <h2 className="text-2xl font-bold">Report Submitted</h2>
          <p className="mt-3 text-black">
            Thank you for speaking up. Your report has been received anonymously.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center px-4 py-16">
      <div className="w-full max-w-xl bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl p-6 sm:p-8">

        {/* Header */}
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          Report an Issue
        </h2>

        <p className="text-center text-gray-600 mt-2">
          Share what’s happening. We’ll take care of the rest.
        </p>

        {/* Trust message */}
        <div className="mt-4 text-center text-sm text-gray-700">
          🔒 No name, email, or personal data is collected.
          <br />
          Your report is processed anonymously using AI.
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          {/* Description */}
          <div>
            <label className="block font-medium mb-2">
              Describe the issue <span className="text-red-500">*</span>
            </label>

            <textarea
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What’s happening? Where is it happening? Since when?"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#444cf7]"
            />

            <p className="text-xs text-gray-500 mt-1">
              Example: “WiFi hasn’t been working in the library for the past week.”
            </p>
          </div>

          {/* Location */}
          <div>
            <label className="block font-medium mb-2">
              Location <span className="text-gray-400">(optional)</span>
            </label>

            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#444cf7]"
            >
              <option value="">Select location</option>
              <option>Library</option>
              <option>Hostel</option>
              <option>Mess</option>
              <option>Washroom</option>
              <option>Classroom</option>
              <option>Campus grounds</option>
              <option>Other</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block font-medium mb-2">
              Issue type <span className="text-gray-400">(optional)</span>
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-[#444cf7]"
            >
              <option value="">Select issue type</option>
              <option>Infrastructure</option>
              <option>Internet / WiFi</option>
              <option>Cleanliness</option>
              <option>Food / Mess</option>
              <option>Safety</option>
              <option>Academics</option>
              <option>Other</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#444cf7] text-white py-3 rounded-xl font-medium text-lg hover:bg-[#373fe0] disabled:opacity-60 transition"
          >
            {loading ? "Submitting..." : "Submit anonymously"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;

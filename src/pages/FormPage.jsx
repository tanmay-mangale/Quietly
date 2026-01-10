import { useState, useEffect } from "react";
import { CircleCheck, AlertCircle } from "lucide-react";
import { signInAnonymously } from "firebase/auth";
import { auth } from "../firebase";

const FormPage = () => {
  const [authReady, setAuthReady] = useState(false);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // âœ… Anonymous login
  useEffect(() => {
    signInAnonymously(auth)
      .then(() => setAuthReady(true))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors
    
    if (!authReady) {
      setError("Please wait a moment and try again.");
      return;
    }

    if (!description.trim()) {
      setError("Please describe the issue.");
      return;
    }

    try {
      setLoading(true);

      const anonymousId = auth.currentUser?.uid;

      const res = await fetch("http://localhost:5000/process-complaint", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description,
          location,
          category,
          anonymousId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Show the specific error from server
        setError(data.error || "Something went wrong. Please try again.");
        console.error("Server error:", data);
        return;
      }

      setSubmitted(true);
    } catch (err) {
      console.error("Request failed:", err);
      setError("Unable to connect to server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // âœ… Success screen
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md flex flex-col items-center gap-4 bg-white/80 backdrop-blur-xl p-8 rounded-2xl shadow-xl text-center">
          <CircleCheck size={64} className="text-green-600" />
          <h2 className="text-2xl font-bold">Report Submitted</h2>
          <p className="text-gray-700">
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
          Share what's happening. We'll take care of the rest.
        </p>

        {/* Trust message */}
        <div className="mt-4 text-center text-sm text-gray-700">
          ðŸ”’ No name, email, or personal data is collected.
          <br />
          A temporary anonymous ID is used only to prevent misuse.
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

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
              onChange={(e) => {
                setDescription(e.target.value);
                setError(""); // Clear error when user types
              }}
              placeholder="What's happening? Where is it happening? Since when?"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />

            <p className="text-xs text-gray-500 mt-1">
              Example: "WiFi hasn't been working in the library for the past week."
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
              className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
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
              className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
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
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium text-lg hover:bg-indigo-700 disabled:opacity-60 transition"
          >
            {loading ? "Submitting..." : "Submit anonymously"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FormPage;
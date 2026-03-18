import { useEffect, useState } from "react";
import axios from "axios";
import QRCode from "react-qr-code";  // generate QR svg to show on screen and use in jsx // only in react
import QRCodeGenerator from "qrcode";  // used to generate downloadable file(png) of QR // in js/react/browser

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

function App() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(false);


  useEffect(() => {    

    const ping = async () => {
          try{
            const res = await axios.get(`${API_BASE_URL}/ping`);
          }
          catch(err){
            console.log(err);
          }
        }
        ping();
  }, []);

  const handleShorten = async () => {
    if (!url || loading) return;
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/shorten`, {
        originalUrl: url,
      });

      const newShortUrl = res.data.shortUrl;
      setShortUrl(newShortUrl);
      setCopied(false);

      const qr = await QRCodeGenerator.toDataURL(newShortUrl);
      setQrImage(qr);
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-8 bg-linear-to-br from-[#0f172a] via-[#1e293b] to-[#020617] text-white">

    {/* Heading */}
    <h1 className="text-5xl font-extrabold text-center bg-linear-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-lg">
      URL Shortener
    </h1>

    {/* Input Card */}
    <div className="w-full max-w-3xl bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl flex flex-col gap-4">

      <input
        type="text"
        placeholder="Paste your long URL here..."
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-400 placeholder-gray-300"
      />

      <button
        onClick={handleShorten}
        disabled={loading}
        className="w-full py-3 rounded-xl font-semibold bg-linear-to-r from-indigo-500 to-purple-500 hover:scale-[1.02] transition-all duration-200 shadow-lg disabled:opacity-50"
      >
        {loading ? "Generating..." : "Shorten URL"}
      </button>
    </div>

    {/* Result Section */}
    {shortUrl && (
      <div className="w-full max-w-3xl bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl flex flex-col items-center gap-4">

        <p className="text-lg font-medium text-gray-300">
          Your shortened link
        </p>

        <a
          href={shortUrl}
          target="_blank"
          className="text-indigo-400 hover:underline break-all text-center"
        >
          {shortUrl}
        </a>

        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className={`w-full py-2 rounded-lg font-medium transition-all ${
            copied
              ? "bg-green-500"
              : "bg-indigo-500 hover:bg-indigo-600"
          }`}
        >
          {copied ? "Copied ✔" : "Copy Link"}
        </button>

        {/* QR Section */}
        <div className="bg-white p-4 rounded-xl shadow-lg mt-4 flex flex-col items-center">
          <p className="text-gray-800 font-semibold mb-2">
            Scan QR Code
          </p>
          <QRCode value={shortUrl} size={180} />
        </div>

        {/* Download Button */}
        {qrImage && (
          <a
            download="qr-code.png"
            href={qrImage}
            className="w-full py-2 rounded-lg text-center font-medium bg-linear-to-r from-pink-500 to-indigo-500 hover:scale-[1.02] transition-all"
          >
            Download QR Code
          </a>
        )}
      </div>
    )}
  </div>
);
}

export default App;

const fs = require("fs");

async function testUpload() {
  const fileContent = "This is a simple test document containing information about TanyaDok. TanyaDok is an AI application that answers questions based on uploaded documents. It uses Gemini embeddings.";
  
  // write text to pdf format so pdf-parse works
  const lines = [
    "%PDF-1.4",
    "1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj",
    "2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj",
    "3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj",
    "4 0 obj<</Length 180>>stream",
    "BT /F1 12 Tf 50 700 Td (" + "This is a simple test document containing information about TanyaDok." + ") Tj ET",
    "BT /F1 12 Tf 50 680 Td (" + "TanyaDok is an AI application that answers questions based on uploaded documents." + ") Tj ET",
    "BT /F1 12 Tf 50 660 Td (" + "It uses Gemini embeddings." + ") Tj ET",
    "endstream",
    "endobj",
    "5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj",
    "xref",
    "0 6",
    "0000000000 65535 f ",
    "0000000009 00000 n ",
    "0000000058 00000 n ",
    "0000000115 00000 n ",
    "0000000266 00000 n ",
    "0000000550 00000 n ",
    "trailer<</Size 6/Root 1 0 R>>",
    "startxref",
    "617",
    "%%EOF",
  ];
  fs.writeFileSync("test.pdf", lines.join("\n"));

  const formData = new FormData();
  const blob = new Blob([fs.readFileSync("test.pdf")], { type: "application/pdf" });
  formData.append("file", blob, "test.pdf");

  console.log("Uploading test PDF...");
  const res = await fetch("http://localhost:3000/api/upload", { method: "POST", body: formData });
  const data = await res.json();
  console.log("Upload response:", JSON.stringify(data));

  if (data.documentId) {
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const s = await (await fetch("http://localhost:3000/api/upload/status/" + data.documentId)).json();
      console.log("Poll " + (i + 1) + ":", s.status, s.progress + "%", s.error || "");
      if (s.status === "completed" || s.status === "error") {
          console.log("Result Doc ID:", data.documentId);
          break;
      }
    }
  }
}

testUpload().catch(console.error);

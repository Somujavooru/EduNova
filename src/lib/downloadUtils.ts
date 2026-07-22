export function secureApiDownload(blob: Blob | string, filename: string, type: "pdf" | "zip" | "excel") {
  // If it's already base64 string, use it directly
  if (typeof blob === 'string' && blob.startsWith('data:')) {
    submitDownloadForm(blob, filename, type);
    return;
  }

  // Convert Blob to base64
  const reader = new FileReader();
  reader.onloadend = () => {
    const base64data = reader.result as string;
    submitDownloadForm(base64data, filename, type);
  };
  if (blob instanceof Blob) {
    reader.readAsDataURL(blob);
  }
}

function submitDownloadForm(base64data: string, filename: string, type: string) {
  // Create form to submit to our secure download API to force native browser headers
  const form = document.createElement("form");
  form.method = "POST";
  form.action = "/api/download/secure";
  form.style.display = "none";
  
  const dataInput = document.createElement("input");
  dataInput.type = "hidden";
  dataInput.name = "fileData";
  dataInput.value = base64data;
  
  const nameInput = document.createElement("input");
  nameInput.type = "hidden";
  nameInput.name = "filename";
  nameInput.value = filename;
  
  const typeInput = document.createElement("input");
  typeInput.type = "hidden";
  typeInput.name = "type";
  typeInput.value = type;
  
  form.appendChild(dataInput);
  form.appendChild(nameInput);
  form.appendChild(typeInput);
  
  document.body.appendChild(form);
  form.submit();
  
  // Cleanup form after submission
  setTimeout(() => {
    document.body.removeChild(form);
  }, 1000);
}

import api from "./api";

export async function uploadImages(files) {
  const urls = await Promise.all(
    files.map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      const data = await api.post("/api/upload", formData);
      return data.url;
    }),
  );
  return urls;
}

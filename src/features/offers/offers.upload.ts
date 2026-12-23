import { supabase } from "../../lib/supabase";
import { preview } from "../auth/auth.store";

export async function uploadOfferImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP up to 2 MB.");
  }
  if (preview) return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Cannot read this file."));
    reader.readAsDataURL(file);
  });
  const path = "images/" + crypto.randomUUID() + "." + file.type.split("/")[1];
  const bucket = supabase.storage.from("offers");
  const { error } = await bucket.upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Upload failed. Check your offers storage bucket or use the gallery.");
  return bucket.getPublicUrl(path).data.publicUrl;
}

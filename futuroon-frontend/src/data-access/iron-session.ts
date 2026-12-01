import { sealData, unsealData } from "iron-session";

export async function encrypt(data: unknown) {
  if (!process.env.SESSION_SECRET)
    throw new Error("SESSION_SECRET deve estar configurado");

  return await sealData(data, {
    password: process.env.SESSION_SECRET,
  });
}

export async function decrypt(sealedData: string) {
  try {
    if (!process.env.SESSION_SECRET)
      throw new Error("SESSION_SECRET deve estar configurado");

    return await unsealData(sealedData, {
      password: process.env.SESSION_SECRET,
    });
  } catch (error) {
    console.error("Falha ao descriptografar:", error);
    return null;
  }
}

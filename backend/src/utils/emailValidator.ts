import dns from 'dns';

/**
 * Checks if the domain part of an email address has active MX (Mail Exchange) records.
 * This efficiently blocks fake domains (e.g., @akdfhkajsdfh.com) that cannot receive mail.
 * 
 * @param email The full email address
 * @returns A promise that resolves to true if MX records exist, false otherwise.
 */
export const isDomainValid = async (email: string): Promise<boolean> => {
  if (!email || !email.includes('@')) return false;
  
  const domain = email.split('@').pop()?.trim();
  if (!domain) return false;

  try {
    const records = await dns.promises.resolveMx(domain);
    return records && records.length > 0;
  } catch (error) {
    // If resolution fails (e.g., ENOTFOUND, ENODATA), the domain is invalid for receiving mail
    return false;
  }
};

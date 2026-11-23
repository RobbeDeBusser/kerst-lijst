export const FAMILY = [
  { name: "Papa", color: "from-blue-500 to-blue-700" },
  { name: "Mama", color: "from-pink-500 to-pink-700" },
  { name: "Robbe", color: "from-green-500 to-green-700" },
  { name: "Brent", color: "from-purple-500 to-purple-700" },
  { name: "Janina", color: "from-yellow-600 to-yellow-800" },
];

export function getMember(name) {
  if (!name) return null;
  return (
    FAMILY.find((m) => m.name.toLowerCase() === name.toLowerCase()) || null
  );
}

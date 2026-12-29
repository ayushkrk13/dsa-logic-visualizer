export interface JokeEntry {
  emoji: string;
  tag: string;
  text: string;
}

export const DSA_JOKES: JokeEntry[] = [
  { emoji: '💀', tag: 'BIG-O', text: "Me: 'My code runs in O(1)!' Reviewer: 'You literally returned hardcoded 42 without solving it.'" },
  { emoji: '🌿', tag: 'BST', text: "Inserted [1, 2, 3, 4, 5] into a plain BST. Congrats, you just built the world's saddest Linked List 😎➡️" },
  { emoji: '🌀', tag: 'AVL', text: "AVL Tree when |BF| hits 2: 'STOP RIGHT THERE, criminal scum. Prepare to be rotated twice!'" },
  { emoji: '🎨', tag: 'RED-BLACK', text: "AVL panics and spins everything. Red-Black sips chai and says: 'Chill bro, just paint the uncle black ☕'" },
  { emoji: '📦', tag: 'B-TREE', text: "Binary trees climb 30 stairs to find a key. B-Tree takes a giant 3-floor elevator like a boss 🛗" },
  { emoji: '🗄️', tag: 'B+ TREE', text: "SQL: 'Give me IDs 100 to 5000!' B+ Tree: 'Watch me sprint across these linked leaves in one breath 🏃‍♂️💨'" },
  { emoji: '🔥', tag: 'RECURSION', text: "Forgot the base case? Welcome to Stack Overflow — both the error AND the website you're opening now!" },
  { emoji: '👑', tag: 'N-QUEENS', text: "Queens make terrible roommates: they attack everyone in the same row, column, AND diagonal." },
  { emoji: '🧠', tag: 'DP', text: "Dynamic Programming = fancy recursion with a diary so it stops paying twice for the same trauma 📔" },
  { emoji: '👉👈', tag: '2-POINTERS', text: "Nested loops: 'We'll be done by Tuesday.' Two Pointers: 'Bro we literally met in the middle in 5 ms.'" },
  { emoji: '🎯', tag: 'BIN SEARCH', text: "Be like Binary Search: pick a midpoint and cut half the drama out of your life instantly ✂️" },
  { emoji: '🤡', tag: 'BFS vs DFS', text: "Problem asks for shortest path in unweighted grid. DFS confidently takes a 400-step scenic detour!" },
  { emoji: '🚨', tag: 'DIJKSTRA', text: "Someone sneaks a -5 edge into Dijkstra's graph. Dijkstra: 'I am calling Bellman-Ford RIGHT NOW ☎️'" },
  { emoji: '🤝', tag: 'UNION-FIND', text: "Why is DSU awful at breakups? It only knows `union()`, never `split()` 😭" },
  { emoji: '🤑', tag: 'GREEDY', text: "Me: 'Greedy passes sample test cases!' Hidden Test Case #47: 'Allow me to introduce myself 😈'" },
  { emoji: '🕳️', tag: 'LINKED LIST', text: "Reversing a linked list without saving `next` first = sending half your RAM to the shadow realm 👻" },
  { emoji: '🥞', tag: 'STACK', text: "A stack walks into a kitchen, sees the pile of unwashed plates, and cries tears of pure LIFO joy." },
  { emoji: '🐍', tag: 'PYTHON', text: "Python dev: 'Look, 4 lines!' C++ dev: 'Nice, only took 40× the memory and 3 coffee breaks!'" },
  { emoji: '☕', tag: 'JAVA', text: "By the time you finish typing `public static void main(String[] args)`, Python already submitted & got AC 😂" },
  { emoji: '🟨', tag: 'JAVASCRIPT', text: "JS `[10, 2, 1].sort()` → `[1, 10, 2]`. Every JS DSA student experiences this villain origin story once." },
  { emoji: '😴', tag: 'SLEEP', text: "3 AM debugging: stare at `i++` vs `j++` for 45 minutes. Finally fix one letter. Feel like Einstein 🧠✨" },
  { emoji: '📊', tag: 'QUICKSORT', text: "QuickSort is fast until your professor passes an already-sorted array with first-element pivot 💀" },
];

export function randomJoke(currentText?: string): JokeEntry {
  const pool = currentText ? DSA_JOKES.filter((j) => j.text !== currentText) : DSA_JOKES;
  return pool[Math.floor(Math.random() * pool.length)] ?? DSA_JOKES[0];
}

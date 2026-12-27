// Reference solutions, used to prove that every built-in problem is solvable
// and that its expected outputs are right.
module.exports = {
  'two-sum': {
    python: 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i',
    javascript: 'function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { if (m.has(target - nums[i])) return [i, m.get(target - nums[i])]; m.set(nums[i], i); } }',
    cpp: 'class Solution { public: vector<int> twoSum(vector<int>& nums, int target) { unordered_map<int,int> m; for (int i = 0; i < (int)nums.size(); i++) { if (m.count(target - nums[i])) return {m[target - nums[i]], i}; m[nums[i]] = i; } return {}; } };',
    java: 'import java.util.HashMap;\npublic int[] twoSum(int[] nums, int target) { HashMap<Integer,Integer> m = new HashMap<>(); for (int i = 0; i < nums.length; i++) { if (m.containsKey(target - nums[i])) return new int[]{m.get(target - nums[i]), i}; m.put(nums[i], i); } return null; }',
  },
  'longest-substring-without-repeating-characters': {
    python: 'class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        last, start, best = {}, 0, 0\n        for i, c in enumerate(s):\n            if last.get(c, -1) >= start:\n                start = last[c] + 1\n            last[c] = i\n            best = max(best, i - start + 1)\n        return best',
    javascript: 'const lengthOfLongestSubstring = (s) => { let st = 0, b = 0; const l = {}; for (let i = 0; i < s.length; i++) { if (l[s[i]] >= st) st = l[s[i]] + 1; l[s[i]] = i; b = Math.max(b, i - st + 1); } return b; };',
    cpp: 'int lengthOfLongestSubstring(string& s) { map<char,int> l; int st = 0, b = 0; for (int i = 0; i < (int)s.size(); i++) { if (l.count(s[i]) && l[s[i]] >= st) st = l[s[i]] + 1; l[s[i]] = i; b = max(b, i - st + 1); } return b; }',
    java: 'public class Solution { public int lengthOfLongestSubstring(String s) { Map<Character,Integer> l = new HashMap<>(); int st = 0, b = 0; for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (l.containsKey(c) && l.get(c) >= st) st = l.get(c) + 1; l.put(c, i); b = Math.max(b, i - st + 1); } return b; } }',
  },
  'merge-k-sorted-lists': {
    python: 'def merge_k_lists(lists):\n    vals = []\n    for n in lists:\n        while n:\n            vals.append(n.val)\n            n = n.next\n    head = None\n    for v in sorted(vals, reverse=True):\n        head = ListNode(v, head)\n    return head',
    javascript: 'function mergeKLists(lists) { const v = []; for (let n of lists) for (; n; n = n.next) v.push(n.val); v.sort((a, b) => b - a); return v.reduce((h, x) => new ListNode(x, h), null); }',
    cpp: 'ListNode* mergeKLists(vector<ListNode*>& lists) { vector<int> v; for (auto n : lists) for (; n; n = n->next) v.push_back(n->val); sort(v.rbegin(), v.rend()); ListNode* h = nullptr; for (int x : v) h = new ListNode(x, h); return h; }',
    java: 'public ListNode mergeKLists(ListNode[] lists) { PriorityQueue<Integer> q = new PriorityQueue<>(Collections.reverseOrder()); for (ListNode n : lists) for (; n != null; n = n.next) q.add(n.val); ListNode h = null; while (!q.isEmpty()) h = new ListNode(q.poll(), h); return h; }',
  },
  'valid-parentheses': {
    python: 'def is_valid(s):\n    st, m = [], {")": "(", "]": "[", "}": "{"}\n    for c in s:\n        if c in m:\n            if not st or st.pop() != m[c]:\n                return False\n        else:\n            st.append(c)\n    return not st',
    javascript: 'function isValid(s) { const m = { ")": "(", "]": "[", "}": "{" }, st = []; for (const c of s) { if (m[c]) { if (st.pop() !== m[c]) return false; } else st.push(c); } return st.length === 0; }',
    cpp: 'bool isValid(string& s) { string st; for (char c : s) { if (c == \'(\') st += \')\'; else if (c == \'[\') st += \']\'; else if (c == \'{\') st += \'}\'; else { if (st.empty() || st.back() != c) return false; st.pop_back(); } } return st.empty(); }',
    java: 'public boolean isValid(String s) { Deque<Character> st = new ArrayDeque<>(); for (char c : s.toCharArray()) { if (c == \'(\') st.push(\')\'); else if (c == \'[\') st.push(\']\'); else if (c == \'{\') st.push(\'}\'); else if (st.isEmpty() || st.pop() != c) return false; } return st.isEmpty(); }',
  },
  'maximum-subarray': {
    python: 'def max_sub_array(nums):\n    cur = best = nums[0]\n    for n in nums[1:]:\n        cur = max(n, cur + n)\n        best = max(best, cur)\n    return best',
    javascript: 'function maxSubArray(n) { let c = n[0], b = n[0]; for (const x of n.slice(1)) { c = Math.max(x, c + x); b = Math.max(b, c); } return b; }',
  },
  'contains-duplicate': {
    python: 'def contains_duplicate(nums):\n    return len(set(nums)) != len(nums)',
    javascript: 'function containsDuplicate(n) { return new Set(n).size !== n.length; }',
  },
  'binary-search': {
    python: 'def search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        m = (lo + hi) // 2\n        if nums[m] == target:\n            return m\n        if nums[m] < target:\n            lo = m + 1\n        else:\n            hi = m - 1\n    return -1',
    javascript: 'function search(n, t) { return n.indexOf(t); }',
  },
  'climbing-stairs': {
    python: 'def climb_stairs(n):\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a',
    javascript: 'function climbStairs(n) { let a = 1, b = 1; while (n--) [a, b] = [b, a + b]; return a; }',
  },
  'merge-intervals': {
    python: 'def merge(intervals):\n    out = []\n    for s, e in sorted(intervals):\n        if out and s <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out',
    javascript: 'function merge(v) { v.sort((a, b) => a[0] - b[0]); const o = []; for (const [s, e] of v) { const l = o[o.length - 1]; if (l && s <= l[1]) l[1] = Math.max(l[1], e); else o.push([s, e]); } return o; }',
    cpp: 'vector<vector<int>> merge(vector<vector<int>>& v) { sort(v.begin(), v.end()); vector<vector<int>> o; for (auto& x : v) { if (!o.empty() && x[0] <= o.back()[1]) o.back()[1] = max(o.back()[1], x[1]); else o.push_back(x); } return o; }',
    java: 'public int[][] merge(int[][] v) { Arrays.sort(v, (a, b) -> a[0] - b[0]); List<int[]> o = new ArrayList<>(); for (int[] x : v) { if (!o.isEmpty() && x[0] <= o.get(o.size() - 1)[1]) o.get(o.size() - 1)[1] = Math.max(o.get(o.size() - 1)[1], x[1]); else o.add(x); } return o.toArray(new int[0][]); }',
  },
  'product-of-array-except-self': {
    python: 'def product_except_self(nums):\n    out, left, right = [1] * len(nums), 1, 1\n    for i in range(len(nums)):\n        out[i] *= left\n        left *= nums[i]\n    for i in reversed(range(len(nums))):\n        out[i] *= right\n        right *= nums[i]\n    return out',
    javascript: 'function productExceptSelf(n) { return n.map((_, i) => n.reduce((p, x, j) => (i === j ? p : p * x), 1)); }',
  },
  'number-of-islands': {
    python: 'def num_islands(grid):\n    def sink(r, c):\n        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c]:\n            grid[r][c] = 0\n            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n                sink(r + a, c + b)\n            return 1\n        return 0\n    return sum(sink(r, c) for r in range(len(grid)) for c in range(len(grid[0])))',
    javascript: 'function numIslands(g) { const f = (r, c) => { if (!g[r] || !g[r][c]) return 0; g[r][c] = 0; f(r + 1, c); f(r - 1, c); f(r, c + 1); f(r, c - 1); return 1; }; let n = 0; for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) n += f(r, c); return n; }',
  },
  'longest-common-prefix': {
    python: 'import os\ndef longest_common_prefix(strs):\n    return os.path.commonprefix(strs)',
    javascript: 'function longestCommonPrefix(s) { let p = s[0]; while (!s.every((x) => x.startsWith(p))) p = p.slice(0, -1); return p; }',
    cpp: 'string longestCommonPrefix(vector<string>& s) { string p = s[0]; for (auto& x : s) while (x.compare(0, p.size(), p) != 0) p.pop_back(); return p; }',
    java: 'public String longestCommonPrefix(String[] s) { String p = s[0]; for (String x : s) while (!x.startsWith(p)) p = p.substring(0, p.length() - 1); return p; }',
  },
};

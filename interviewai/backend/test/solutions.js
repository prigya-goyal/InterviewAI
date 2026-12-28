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
  'best-time-to-buy-and-sell-stock': {
    python: 'def max_profit(prices):\n    lowest = prices[0]\n    best = 0\n    for price in prices:\n        lowest = min(lowest, price)\n        best = max(best, price - lowest)\n    return best',
    javascript: 'function maxProfit(p) { let low = Infinity, best = 0; for (const x of p) { low = Math.min(low, x); best = Math.max(best, x - low); } return best; }',
    cpp: 'int maxProfit(vector<int>& p) { int low = INT_MAX, best = 0; for (int x : p) { low = min(low, x); best = max(best, x - low); } return best; }',
    java: 'public int maxProfit(int[] p) { int low = Integer.MAX_VALUE, best = 0; for (int x : p) { low = Math.min(low, x); best = Math.max(best, x - low); } return best; }',
  },
  'valid-anagram': {
    python: 'def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for c in t:\n        if counts.get(c, 0) == 0:\n            return False\n        counts[c] -= 1\n    return True',
    javascript: 'function isAnagram(s, t) { const f = (x) => x.split(\'\').sort().join(\'\'); return f(s) === f(t); }',
    cpp: 'bool isAnagram(string& s, string& t) { sort(s.begin(), s.end()); sort(t.begin(), t.end()); return s == t; }',
    java: 'public boolean isAnagram(String s, String t) { int[] c = new int[26]; for (char x : s.toCharArray()) c[x - \'a\']++; for (char x : t.toCharArray()) c[x - \'a\']--; for (int x : c) if (x != 0) return false; return true; }',
  },
  'valid-palindrome': {
    python: 'def is_palindrome(s):\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True',
    javascript: 'function isPalindrome(s) { const c = s.toLowerCase().replace(/[^a-z0-9]/g, \'\'); return c === c.split(\'\').reverse().join(\'\'); }',
    cpp: 'bool isPalindrome(string& s) { string c; for (char x : s) if (isalnum(x)) c += tolower(x); return c == string(c.rbegin(), c.rend()); }',
    java: 'public boolean isPalindrome(String s) { String c = s.toLowerCase().replaceAll("[^a-z0-9]", ""); return new StringBuilder(c).reverse().toString().equals(c); }',
  },
  'reverse-linked-list': {
    python: 'def reverse_list(head):\n    previous = None\n    while head:\n        following = head.next\n        head.next = previous\n        previous = head\n        head = following\n    return previous',
    javascript: 'function reverseList(h) { let p = null; while (h) { const n = h.next; h.next = p; p = h; h = n; } return p; }',
    cpp: 'ListNode* reverseList(ListNode* h) { ListNode* p = nullptr; while (h) { ListNode* n = h->next; h->next = p; p = h; h = n; } return p; }',
    java: 'public ListNode reverseList(ListNode h) { ListNode p = null; while (h != null) { ListNode n = h.next; h.next = p; p = h; h = n; } return p; }',
  },
  'maximum-depth-of-binary-tree': {
    python: 'def max_depth(root):\n    if root is None:\n        return 0\n    return 1 + max(max_depth(root.left), max_depth(root.right))',
    javascript: 'function maxDepth(r) { return r ? 1 + Math.max(maxDepth(r.left), maxDepth(r.right)) : 0; }',
    cpp: 'int maxDepth(TreeNode* r) { return r ? 1 + max(maxDepth(r->left), maxDepth(r->right)) : 0; }',
    java: 'public int maxDepth(TreeNode r) { return r == null ? 0 : 1 + Math.max(maxDepth(r.left), maxDepth(r.right)); }',
  },
  'invert-binary-tree': {
    python: 'def invert_tree(root):\n    if root is None:\n        return None\n    root.left, root.right = invert_tree(root.right), invert_tree(root.left)\n    return root',
    javascript: 'function invertTree(r) { if (r) [r.left, r.right] = [invertTree(r.right), invertTree(r.left)]; return r; }',
    cpp: 'TreeNode* invertTree(TreeNode* r) { if (r) { swap(r->left, r->right); invertTree(r->left); invertTree(r->right); } return r; }',
    java: 'public TreeNode invertTree(TreeNode r) { if (r == null) return null; TreeNode l = invertTree(r.left); r.left = invertTree(r.right); r.right = l; return r; }',
  },
  'binary-tree-level-order-traversal': {
    python: 'def level_order(root):\n    result = []\n    level = [root] if root else []\n    while level:\n        result.append([node.val for node in level])\n        level = [child for node in level for child in (node.left, node.right) if child]\n    return result',
    javascript: 'function levelOrder(r) { const o = []; const f = (n, d) => { if (!n) return; (o[d] = o[d] || []).push(n.val); f(n.left, d + 1); f(n.right, d + 1); }; f(r, 0); return o; }',
    cpp: 'vector<vector<int>> levelOrder(TreeNode* r) { vector<vector<int>> o; queue<TreeNode*> q; if (r) q.push(r); while (!q.empty()) { vector<int> l; for (int k = q.size(); k > 0; k--) { TreeNode* n = q.front(); q.pop(); l.push_back(n->val); if (n->left) q.push(n->left); if (n->right) q.push(n->right); } o.push_back(l); } return o; }',
    java: 'public int[][] levelOrder(TreeNode r) { List<int[]> o = new ArrayList<>(); List<TreeNode> l = new ArrayList<>(); if (r != null) l.add(r); while (!l.isEmpty()) { o.add(l.stream().mapToInt(n -> n.val).toArray()); List<TreeNode> m = new ArrayList<>(); for (TreeNode n : l) { if (n.left != null) m.add(n.left); if (n.right != null) m.add(n.right); } l = m; } return o.toArray(new int[0][]); }',
  },
  'validate-binary-search-tree': {
    python: 'def is_valid_bst(root, low=None, high=None):\n    if root is None:\n        return True\n    if low is not None and root.val <= low:\n        return False\n    if high is not None and root.val >= high:\n        return False\n    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)',
    javascript: 'function isValidBST(r, lo = -Infinity, hi = Infinity) { return !r || (r.val > lo && r.val < hi && isValidBST(r.left, lo, r.val) && isValidBST(r.right, r.val, hi)); }',
    cpp: 'class Solution { bool f(TreeNode* r, long long lo, long long hi) { return !r || (r->val > lo && r->val < hi && f(r->left, lo, r->val) && f(r->right, r->val, hi)); } public: bool isValidBST(TreeNode* r) { return f(r, LLONG_MIN, LLONG_MAX); } };',
    java: 'public boolean isValidBST(TreeNode r) { return f(r, Long.MIN_VALUE, Long.MAX_VALUE); }\nboolean f(TreeNode r, long lo, long hi) { return r == null || (r.val > lo && r.val < hi && f(r.left, lo, r.val) && f(r.right, r.val, hi)); }',
  },
  'container-with-most-water': {
    python: 'def max_area(height):\n    left, right = 0, len(height) - 1\n    best = 0\n    while left < right:\n        best = max(best, (right - left) * min(height[left], height[right]))\n        if height[left] < height[right]:\n            left += 1\n        else:\n            right -= 1\n    return best',
    javascript: 'function maxArea(h) { let b = 0; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) b = Math.max(b, (j - i) * Math.min(h[i], h[j])); return b; }',
    cpp: 'int maxArea(vector<int>& h) { int l = 0, r = h.size() - 1, b = 0; while (l < r) { b = max(b, (r - l) * min(h[l], h[r])); if (h[l] < h[r]) l++; else r--; } return b; }',
    java: 'public int maxArea(int[] h) { int l = 0, r = h.length - 1, b = 0; while (l < r) { b = Math.max(b, (r - l) * Math.min(h[l], h[r])); if (h[l] < h[r]) l++; else r--; } return b; }',
  },
  'search-in-rotated-sorted-array': {
    python: 'def search_rotated(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[low] <= nums[mid]:\n            if nums[low] <= target < nums[mid]:\n                high = mid - 1\n            else:\n                low = mid + 1\n        else:\n            if nums[mid] < target <= nums[high]:\n                low = mid + 1\n            else:\n                high = mid - 1\n    return -1',
    javascript: 'function searchRotated(n, t) { return n.indexOf(t); }',
    cpp: 'int searchRotated(vector<int>& n, int t) { int l = 0, h = n.size() - 1; while (l <= h) { int m = (l + h) / 2; if (n[m] == t) return m; if (n[l] <= n[m]) { if (n[l] <= t && t < n[m]) h = m - 1; else l = m + 1; } else { if (n[m] < t && t <= n[h]) l = m + 1; else h = m - 1; } } return -1; }',
    java: 'public int searchRotated(int[] n, int t) { for (int i = 0; i < n.length; i++) if (n[i] == t) return i; return -1; }',
  },
  'coin-change': {
    python: 'def coin_change(coins, amount):\n    fewest = [0] + [float(\'inf\')] * amount\n    for total in range(1, amount + 1):\n        for coin in coins:\n            if coin <= total:\n                fewest[total] = min(fewest[total], fewest[total - coin] + 1)\n    return fewest[amount] if fewest[amount] != float(\'inf\') else -1',
    javascript: 'function coinChange(c, a) { const d = [0]; for (let i = 1; i <= a; i++) { d[i] = Infinity; for (const x of c) if (x <= i) d[i] = Math.min(d[i], d[i - x] + 1); } return d[a] === Infinity ? -1 : d[a]; }',
    cpp: 'int coinChange(vector<int>& c, int a) { vector<int> d(a + 1, a + 1); d[0] = 0; for (int x : c) for (int i = x; i <= a; i++) d[i] = min(d[i], d[i - x] + 1); return d[a] > a ? -1 : d[a]; }',
    java: 'public int coinChange(int[] c, int a) { int[] d = new int[a + 1]; Arrays.fill(d, a + 1); d[0] = 0; for (int x : c) for (int i = x; i <= a; i++) d[i] = Math.min(d[i], d[i - x] + 1); return d[a] > a ? -1 : d[a]; }',
  },
  'course-schedule': {
    python: 'def can_finish(num_courses, prerequisites):\n    unlocks = [[] for _ in range(num_courses)]\n    needs = [0] * num_courses\n    for course, before in prerequisites:\n        unlocks[before].append(course)\n        needs[course] += 1\n    ready = [c for c in range(num_courses) if needs[c] == 0]\n    taken = 0\n    while ready:\n        taken += 1\n        for course in unlocks[ready.pop()]:\n            needs[course] -= 1\n            if needs[course] == 0:\n                ready.append(course)\n    return taken == num_courses',
    javascript: 'function canFinish(n, p) { const s = Array(n).fill(0); const f = (c) => { if (s[c]) return s[c] === 2; s[c] = 1; for (const [a, b] of p) if (a === c && !f(b)) return false; s[c] = 2; return true; }; return s.every((_, c) => f(c)); }',
    cpp: 'bool canFinish(int n, vector<vector<int>>& p) { vector<vector<int>> g(n); vector<int> d(n); for (auto& e : p) { g[e[1]].push_back(e[0]); d[e[0]]++; } queue<int> q; for (int i = 0; i < n; i++) if (!d[i]) q.push(i); int t = 0; while (!q.empty()) { int c = q.front(); q.pop(); t++; for (int x : g[c]) if (!--d[x]) q.push(x); } return t == n; }',
    java: 'public boolean canFinish(int n, int[][] p) { boolean[] done = new boolean[n]; int left = n; boolean moved = true; while (moved) { moved = false; for (int c = 0; c < n; c++) { if (done[c]) continue; boolean ok = true; for (int[] e : p) if (e[0] == c && !done[e[1]]) ok = false; if (ok) { done[c] = true; left--; moved = true; } } } return left == 0; }',
  },
  'trapping-rain-water': {
    python: 'def trap(height):\n    left, right = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while left < right:\n        if height[left] < height[right]:\n            left_max = max(left_max, height[left])\n            water += left_max - height[left]\n            left += 1\n        else:\n            right_max = max(right_max, height[right])\n            water += right_max - height[right]\n            right -= 1\n    return water',
    javascript: 'function trap(h) { return h.reduce((s, x, i) => s + Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - x, 0); }',
    cpp: 'int trap(vector<int>& h) { int n = h.size(), s = 0; vector<int> r(n + 1, 0); for (int i = n - 1; i >= 0; i--) r[i] = max(r[i + 1], h[i]); int l = 0; for (int i = 0; i < n; i++) { l = max(l, h[i]); s += min(l, r[i]) - h[i]; } return s; }',
    java: 'public int trap(int[] h) { int l = 0, r = h.length - 1, a = 0, b = 0, s = 0; while (l < r) { if (h[l] < h[r]) { a = Math.max(a, h[l]); s += a - h[l++]; } else { b = Math.max(b, h[r]); s += b - h[r--]; } } return s; }',
  },
};

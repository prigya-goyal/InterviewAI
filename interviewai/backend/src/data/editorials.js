/**
 * Explanations for the built-in problems. `code` is Python; the tests run it
 * against every test case, so an editorial can never show a broken solution.
 */
const editorials = {
  'two-sum': {
    text: 'Checking every pair works but takes O(n^2) time. Instead, walk through the array once and remember each number and its index in a hash map. For the current number `n`, the partner you need is `target - n`. If it is already in the map, you are done.\n\nStoring a number only after checking for its partner means the same element is never used twice.',
    time: 'O(n)', space: 'O(n)',
    code: 'def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i',
  },
  'longest-substring-without-repeating-characters': {
    text: 'Keep a window that never contains a repeated character. Move its right edge one step at a time and remember where each character was last seen. If the new character is already inside the window, jump the left edge to just after its previous position.\n\nThe check `last[c] >= start` matters: an old position to the left of the window must be ignored. The input `abba` breaks solutions that forget it.',
    time: 'O(n)', space: 'O(k) for k different characters',
    code: 'def length_of_longest_substring(s):\n    last = {}\n    start = best = 0\n    for i, c in enumerate(s):\n        if c in last and last[c] >= start:\n            start = last[c] + 1\n        last[c] = i\n        best = max(best, i - start + 1)\n    return best',
  },
  'merge-k-sorted-lists': {
    text: 'The next node of the answer is always the smallest of the k current heads. A min-heap finds it in O(log k). Pop the smallest node, attach it to the result, and push the node that followed it.\n\nThe list index `i` is stored next to the value so that two equal values never make Python compare two `ListNode` objects, which would raise an error.',
    time: 'O(N log k) for N nodes in total', space: 'O(k)',
    code: 'import heapq\n\ndef merge_k_lists(lists):\n    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]\n    heapq.heapify(heap)\n    dummy = tail = ListNode()\n    while heap:\n        _, i, node = heapq.heappop(heap)\n        tail.next = node\n        tail = node\n        if node.next:\n            heapq.heappush(heap, (node.next.val, i, node.next))\n    return dummy.next',
  },
  'valid-parentheses': {
    text: 'The bracket opened last must be closed first, which is exactly how a stack behaves. Push every opening bracket. For a closing bracket, the top of the stack must be its matching opener.\n\nTwo cases are easy to miss: a closing bracket when the stack is empty, and openers left over at the end.',
    time: 'O(n)', space: 'O(n)',
    code: 'def is_valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for c in s:\n        if c in pairs:\n            if not stack or stack.pop() != pairs[c]:\n                return False\n        else:\n            stack.append(c)\n    return not stack',
  },
  'maximum-subarray': {
    text: 'This is Kadane\'s algorithm. At each number there are two choices: extend the subarray that ended just before it, or start a new one here. Extending only helps if the previous sum was positive.\n\nStart from the first element, not from 0. Otherwise an array of only negative numbers gives the wrong answer.',
    time: 'O(n)', space: 'O(1)',
    code: 'def max_sub_array(nums):\n    current = best = nums[0]\n    for n in nums[1:]:\n        current = max(n, current + n)\n        best = max(best, current)\n    return best',
  },
  'contains-duplicate': {
    text: 'Remember the numbers you have seen in a set. If a number is already there, you have found a duplicate and can stop early.\n\nSorting first and comparing neighbours also works. It needs O(n log n) time but less extra memory, which is a good trade-off to mention.',
    time: 'O(n)', space: 'O(n)',
    code: 'def contains_duplicate(nums):\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n        seen.add(n)\n    return False',
  },
  'binary-search': {
    text: 'Because the array is sorted, comparing the target with the middle element rules out half of what is left. Repeat until you find it or nothing is left.\n\nUse `low <= high` so that a range of one element is still checked, and always move past `mid`, otherwise the loop can run forever.',
    time: 'O(log n)', space: 'O(1)',
    code: 'def search(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1',
  },
  'climbing-stairs': {
    text: 'Think about the last move. To reach step `n` you came from step `n - 1` or from step `n - 2`, so `ways(n) = ways(n - 1) + ways(n - 2)`. This is the Fibonacci sequence.\n\nPlain recursion solves the same steps again and again and takes exponential time. Only the last two values are needed, so two variables are enough.',
    time: 'O(n)', space: 'O(1)',
    code: 'def climb_stairs(n):\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a',
  },
  'merge-intervals': {
    text: 'Sort the intervals by their start. After that, an interval can only overlap the last one in the result. If it starts before that one ends, or exactly where it ends, extend the end. Otherwise add it as a new interval.\n\nTake the `max` of both ends: in `[1,10], [2,3]` the second interval lies completely inside the first.',
    time: 'O(n log n) because of sorting', space: 'O(n)',
    code: 'def merge(intervals):\n    merged = []\n    for start, end in sorted(intervals):\n        if merged and start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged',
  },
  'product-of-array-except-self': {
    text: 'The answer at each position is the product of everything to its left times the product of everything to its right. One pass from the left fills in the first part, and one pass from the right multiplies in the second.\n\nDividing the total product looks simpler, but it fails as soon as the array contains a zero.',
    time: 'O(n)', space: 'O(1) besides the output',
    code: 'def product_except_self(nums):\n    result = [1] * len(nums)\n    left = 1\n    for i in range(len(nums)):\n        result[i] = left\n        left *= nums[i]\n    right = 1\n    for i in range(len(nums) - 1, -1, -1):\n        result[i] *= right\n        right *= nums[i]\n    return result',
  },
  'number-of-islands': {
    text: 'Scan the grid. Each time you find land that has not been visited, that is a new island: count it, then visit all the land connected to it so it is not counted again. Setting visited cells to 0 avoids a separate visited set.\n\nThis version uses its own stack instead of recursion, because one large island could go past Python\'s recursion limit.',
    time: 'O(rows * columns)', space: 'O(rows * columns) in the worst case',
    code: 'def num_islands(grid):\n    rows, cols = len(grid), len(grid[0])\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == 0:\n                continue\n            count += 1\n            grid[r][c] = 0\n            stack = [(r, c)]\n            while stack:\n                x, y = stack.pop()\n                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):\n                    if 0 <= nx < rows and 0 <= ny < cols and grid[nx][ny] == 1:\n                        grid[nx][ny] = 0\n                        stack.append((nx, ny))\n    return count',
  },
  'longest-common-prefix': {
    text: 'Compare the strings one position at a time. As soon as a string is too short or has a different character, everything before that position is the answer.\n\nLooping over the first string is enough, because the prefix can never be longer than any one of the strings.',
    time: 'O(S) for S characters in total', space: 'O(1) besides the output',
    code: 'def longest_common_prefix(strs):\n    for i, c in enumerate(strs[0]):\n        for s in strs[1:]:\n            if i == len(s) or s[i] != c:\n                return strs[0][:i]\n    return strs[0]',
  },
};

const toMarkdown = ({ text, time, space, code }) =>
  `${text}\n\n\`\`\`python\n${code}\n\`\`\`\n\nTime: ${time}\nSpace: ${space}`;

module.exports = { editorials, toMarkdown };

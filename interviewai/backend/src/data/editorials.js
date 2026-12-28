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
  'best-time-to-buy-and-sell-stock': {
    text: 'If you sell on a given day, the best day to have bought is the cheapest day so far. Walk through the prices once, keep the lowest price seen, and check the profit of selling today.\n\nTaking the overall minimum and maximum does not work, because the maximum may come before the minimum.',
    time: 'O(n)', space: 'O(1)',
    code: 'def max_profit(prices):\n    lowest = prices[0]\n    best = 0\n    for price in prices:\n        lowest = min(lowest, price)\n        best = max(best, price - lowest)\n    return best',
  },
  'valid-anagram': {
    text: 'Two strings are anagrams when every letter appears equally often in both. Count the letters of `s`, then subtract the letters of `t`. If a count would go below zero, `t` has a letter that `s` does not have enough of.\n\nCompare the lengths first. Without that check, `ab` and `a` would look like a match. Sorting both strings also works, but takes O(n log n).',
    time: 'O(n)', space: 'O(1), because there are only 26 letters',
    code: 'def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for c in t:\n        if counts.get(c, 0) == 0:\n            return False\n        counts[c] -= 1\n    return True',
  },
  'valid-palindrome': {
    text: 'Use one pointer at each end. Move each pointer past characters that are not letters or digits, then compare the two characters in lower case. If they differ, it is not a palindrome.\n\nA string with nothing but punctuation counts as a palindrome, because nothing is left to compare. Building a cleaned copy and reversing it is also correct, but needs O(n) extra memory.',
    time: 'O(n)', space: 'O(1)',
    code: 'def is_palindrome(s):\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True',
  },
  'reverse-linked-list': {
    text: 'Walk along the list and make each node point to the one before it. Three references are enough: the previous node, the current node, and the node that comes next.\n\nSave `next` before you overwrite it, otherwise the rest of the list is lost. At the end, `previous` is the new head.',
    time: 'O(n)', space: 'O(1)',
    code: 'def reverse_list(head):\n    previous = None\n    while head:\n        following = head.next\n        head.next = previous\n        previous = head\n        head = following\n    return previous',
  },
  'maximum-depth-of-binary-tree': {
    text: 'The depth of a tree is one more than the depth of its deeper subtree. An empty tree has depth 0, which is where the recursion stops.\n\nThe extra space is the height of the tree, because that many calls are open at the same time. A tree that is just one long chain is the worst case.',
    time: 'O(n)', space: 'O(h) for a tree of height h',
    code: 'def max_depth(root):\n    if root is None:\n        return 0\n    return 1 + max(max_depth(root.left), max_depth(root.right))',
  },
  'invert-binary-tree': {
    text: 'Mirroring a tree means swapping the two children of every node. Swap them at the current node and let recursion handle both subtrees.\n\nIn Python both sides are assigned in one statement. In other languages, save one child in a variable first, otherwise it is overwritten.',
    time: 'O(n)', space: 'O(h) for a tree of height h',
    code: 'def invert_tree(root):\n    if root is None:\n        return None\n    root.left, root.right = invert_tree(root.right), invert_tree(root.left)\n    return root',
  },
  'binary-tree-level-order-traversal': {
    text: 'This is breadth-first search. Keep the nodes of the current level in a list, collect their values, and build the next level from their children.\n\nWorking on one whole level at a time answers the usual question of where a level ends. An empty tree has no levels, so the result is an empty list.',
    time: 'O(n)', space: 'O(w) for the widest level',
    code: 'def level_order(root):\n    result = []\n    level = [root] if root else []\n    while level:\n        result.append([node.val for node in level])\n        level = [child for node in level for child in (node.left, node.right) if child]\n    return result',
  },
  'validate-binary-search-tree': {
    text: 'Every node has a range of allowed values. The root can be anything. Going left lowers the upper limit to the value of the node, and going right raises the lower limit.\n\nComparing each node only with its children is the classic mistake. In `[5,4,6,null,null,3,7]` every parent and child look fine, but 3 is in the right subtree of 5. Also avoid using the smallest integer as a starting limit, because a node may hold exactly that value.',
    time: 'O(n)', space: 'O(h) for a tree of height h',
    code: 'def is_valid_bst(root, low=None, high=None):\n    if root is None:\n        return True\n    if low is not None and root.val <= low:\n        return False\n    if high is not None and root.val >= high:\n        return False\n    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)',
  },
  'container-with-most-water': {
    text: 'Start with the widest pair of lines and move inwards. The shorter line limits the water, so moving the taller one can only make things worse: the width shrinks and the height cannot grow. Always move the shorter one.\n\nThat argument is what an interviewer wants to hear, because it explains why skipping the other pairs is safe.',
    time: 'O(n)', space: 'O(1)',
    code: 'def max_area(height):\n    left, right = 0, len(height) - 1\n    best = 0\n    while left < right:\n        best = max(best, (right - left) * min(height[left], height[right]))\n        if height[left] < height[right]:\n            left += 1\n        else:\n            right -= 1\n    return best',
  },
  'search-in-rotated-sorted-array': {
    text: 'Binary search still works, because at least one half around the middle is always sorted. Find out which half that is, and check whether the target lies inside it. If it does, continue there, otherwise continue in the other half.\n\nUse `<=` in `nums[low] <= nums[mid]`. With two elements left, `low` and `mid` are the same position, and that single element counts as a sorted half.',
    time: 'O(log n)', space: 'O(1)',
    code: 'def search_rotated(nums, target):\n    low, high = 0, len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[low] <= nums[mid]:\n            if nums[low] <= target < nums[mid]:\n                high = mid - 1\n            else:\n                low = mid + 1\n        else:\n            if nums[mid] < target <= nums[high]:\n                low = mid + 1\n            else:\n                high = mid - 1\n    return -1',
  },
  'coin-change': {
    text: 'Work out the answer for every amount from 0 upwards. If the last coin is `c`, the rest is `amount - c`, and its answer is already known. Try every coin as the last one and keep the smallest result.\n\nAlways taking the largest coin fails: for coins `[1,3,4]` and amount 6 it gives 4 + 1 + 1, but 3 + 3 is better.',
    time: 'O(amount * number of coins)', space: 'O(amount)',
    code: 'def coin_change(coins, amount):\n    fewest = [0] + [float(\'inf\')] * amount\n    for total in range(1, amount + 1):\n        for coin in coins:\n            if coin <= total:\n                fewest[total] = min(fewest[total], fewest[total - coin] + 1)\n    return fewest[amount] if fewest[amount] != float(\'inf\') else -1',
  },
  'course-schedule': {
    text: 'Treat the courses as a graph. It is impossible to finish exactly when the graph has a cycle. Take every course that needs nothing, and cross it off the requirements of the others. Any course with no requirements left can be taken next.\n\nIf all courses get taken, there was no cycle. Courses in a cycle always wait for each other and are never reached. This is Kahn\'s algorithm for topological sorting.',
    time: 'O(V + E) for V courses and E pairs', space: 'O(V + E)',
    code: 'def can_finish(num_courses, prerequisites):\n    unlocks = [[] for _ in range(num_courses)]\n    needs = [0] * num_courses\n    for course, before in prerequisites:\n        unlocks[before].append(course)\n        needs[course] += 1\n    ready = [c for c in range(num_courses) if needs[c] == 0]\n    taken = 0\n    while ready:\n        taken += 1\n        for course in unlocks[ready.pop()]:\n            needs[course] -= 1\n            if needs[course] == 0:\n                ready.append(course)\n    return taken == num_courses',
  },
  'trapping-rain-water': {
    text: 'The water above a bar reaches up to the lower of two heights: the highest bar on its left and the highest bar on its right. Storing both for every position works, but needs O(n) memory.\n\nTwo pointers avoid that. Move the pointer on the side with the lower bar. On that side the limit is already known, because a bar at least as high is waiting on the other side.',
    time: 'O(n)', space: 'O(1)',
    code: 'def trap(height):\n    left, right = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while left < right:\n        if height[left] < height[right]:\n            left_max = max(left_max, height[left])\n            water += left_max - height[left]\n            left += 1\n        else:\n            right_max = max(right_max, height[right])\n            water += right_max - height[right]\n            right -= 1\n    return water',
  },
};

const toMarkdown = ({ text, time, space, code }) =>
  `${text}\n\n\`\`\`python\n${code}\n\`\`\`\n\nTime: ${time}\nSpace: ${space}`;

module.exports = { editorials, toMarkdown };

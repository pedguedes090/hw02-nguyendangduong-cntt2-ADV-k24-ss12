// Test trường hợp biên của spec (Bài 8), viết tay trước khi chạy: mỗi test canh một chỗ
// mà các test cốt lõi của Task 1 đến 3 chưa chạm tới. Dữ liệu dùng là data/tasks.json thật.
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTaskFilter, filterTasks } = require('../src/utils/task-filter');
const { readTasks } = require('../src/store');

const parse = query => parseTaskFilter(new URLSearchParams(query));
const ids = query => {
  const { filter, error } = parse(query);
  assert.equal(error, undefined, `không được báo lỗi với ${query}`);
  return filterTasks(readTasks(), filter).map(t => t.id);
};

test('tiêu chí 15: due_to là ngày không có thật (2026-02-30) cũng phải là lỗi, không chỉ due_from', () => {
  const result = parse('due_to=2026-02-30');
  assert.equal(typeof result.error, 'string');
  assert.equal(result.filter, undefined);
});

test('tiêu chí 11: khoảng hạn đúng một ngày (due_from bằng due_to) là hợp lệ, trả đúng việc #3', () => {
  assert.deepEqual(ids('due_from=2026-12-14&due_to=2026-12-14'), [3]);
});

test('tiêu chí 14: assignee_id=0 là lỗi, không được nhận rồi lọc ra mảng rỗng', () => {
  const result = parse('assignee_id=0');
  assert.equal(typeof result.error, 'string');
});

test('tiêu chí 13: người phụ trách không có trong nhóm (assignee_id=5) không phải lỗi, trả mảng rỗng', () => {
  assert.deepEqual(ids('assignee_id=5'), []);
});

test('tiêu chí 6: ô tìm chỉ có dấu cách là không tìm, trả đủ sáu việc', () => {
  assert.deepEqual(ids('q=%20%20%20'), [1, 2, 3, 4, 5, 6]);
});

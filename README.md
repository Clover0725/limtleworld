# 림틀월드 매시간 집계 기록

`history.jsonl`의 한 줄이 한 번의 기록이다. 자동 실행이 [공개 집계](https://firestore.googleapis.com/v1/projects/limtleworld/databases/(default)/documents/rounds/t0-1)를 읽어 덧붙인다.

- `at` 실제로 읽은 시각(UTC), `changed` 집계가 마지막으로 바뀐 시각, `n` 투표한 사람 수
- `k0`~`k13` 유지, `d0`~`d13` 강등. 번호는 사이트 `config.js`의 인격 순서다.
- 자동 실행은 몇 분에서 수십 분 늦거나 빠질 수 있다.

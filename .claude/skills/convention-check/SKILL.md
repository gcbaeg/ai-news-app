---
name: convention-check
description: 커밋 전 변경된 코드를 검토한다. 코딩 컨벤션 준수 여부와 코드 품질을 점검한다.
disable-model-invocation: true
allowed-tools: Bash(git *)
---

# 컨벤션 검토

## 절차

1. 현재 브랜치에서 변경된 코드를 Bash 도구로 가져온다.
   - `git status --short --untracked-files=all`: 변경된 파일 목록
   - `git diff HEAD`: 커밋하지 않은 변경(스테이징 포함)
   - 새로 추가되어 아직 추적되지 않는 파일(`??`)은 diff에 나오지 않으므로 파일을 직접 읽는다.
   - 변경된 코드가 없으면 검토할 내용이 없다고 알리고 끝낸다.
2. [conventions.md](conventions.md)의 규칙을 기준으로 변경된 코드를 검토하고, 각 항목을 '통과' 또는 '개선 필요'로 표시한다. 해당하는 코드가 없는 항목은 '통과(해당 없음)'로 표시한다.
3. '개선 필요' 항목이 있으면 파일 경로와 줄 번호를 밝히고, 어떻게 수정해야 하는지 현재 코드와 수정 코드 예시를 함께 알려 준다.
4. 모든 항목이 '통과'라면 '커밋 준비가 완료되었습니다!'를 출력한다.

코드는 검토만 하고 수정하거나 커밋하지 않는다.

## 참조 파일

- 검토 기준: [conventions.md](conventions.md)

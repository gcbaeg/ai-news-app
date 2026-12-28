-- 초기 카테고리. `기타`는 삭제할 수 없다.
INSERT INTO "categories" ("name", "is_deletable") VALUES
	('모델·연구', true),
	('제품·서비스', true),
	('기업·투자', true),
	('정책·규제', true),
	('기타', false)
ON CONFLICT ("name") DO NOTHING;

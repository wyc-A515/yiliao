-- 已有 MySQL 数据库升级时执行一次。保留原有正文和药品关联。
ALTER TABLE insurance_policy
 ADD COLUMN publisher VARCHAR(160),
 ADD COLUMN published_on DATE,
 ADD COLUMN effective_on DATE,
 ADD COLUMN source_url VARCHAR(1024);

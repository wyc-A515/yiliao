-- 仅用于已按旧版 mysql.sql 建库的 MySQL 8 实例。备份后执行一次。
SET NAMES utf8mb4;
SET default_storage_engine=InnoDB;
CREATE TABLE IF NOT EXISTS hospital(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL,
 city_id BIGINT NOT NULL,
 UNIQUE(city_id,name),
 FOREIGN KEY(city_id) REFERENCES city(id)
);
CREATE TABLE IF NOT EXISTS department(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(64) NOT NULL,
 hospital_id BIGINT NOT NULL,
 UNIQUE(hospital_id,name),
 FOREIGN KEY(hospital_id) REFERENCES hospital(id)
);
ALTER TABLE doctor ADD COLUMN department_id BIGINT,
 ADD FOREIGN KEY(department_id) REFERENCES department(id);
CREATE OR REPLACE VIEW permission AS
SELECT 2 AS id, 0 AS pid, 'M02' AS name, '/doctors' AS path, 'DoctorList' AS component, '医师管理' AS title
UNION ALL SELECT 3 AS id, 0 AS pid, 'M03' AS name, '/companies' AS path, 'CompanyList' AS component, '医药公司' AS title
UNION ALL SELECT 4 AS id, 0 AS pid, 'M04' AS name, '/company-policies' AS path, 'PolicyList' AS component, '公司政策' AS title
UNION ALL SELECT 5 AS id, 0 AS pid, 'M05' AS name, '/cities' AS path, 'CityList' AS component, '城市信息' AS title
UNION ALL SELECT 6 AS id, 0 AS pid, 'M06' AS name, '/insurance-policies' AS path, 'InsuranceList' AS component, '医保政策' AS title
UNION ALL SELECT 7 AS id, 0 AS pid, 'M07' AS name, '/drugs' AS path, 'DrugList' AS component, '药品信息' AS title
UNION ALL SELECT 8 AS id, 0 AS pid, 'M08' AS name, '/materials' AS path, 'MaterialList' AS component, '必备材料' AS title
UNION ALL SELECT 9 AS id, 0 AS pid, 'M09' AS name, '/sites' AS path, 'SiteList' AS component, '销售地点' AS title
UNION ALL SELECT 10 AS id, 0 AS pid, 'M10' AS name, '/hospitals' AS path, 'HospitalList' AS component, '医院管理' AS title;
CREATE OR REPLACE VIEW role_permission AS SELECT r.id AS role_id,p.id AS permission_id FROM sys_role r CROSS JOIN permission p WHERE r.code='ADMIN' OR p.id BETWEEN 3 AND 9;

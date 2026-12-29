CREATE TABLE IF NOT EXISTS sys_role(id BIGINT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(16) UNIQUE NOT NULL CHECK(code IN ('ADMIN','DOCTOR')),name VARCHAR(32) NOT NULL);
CREATE TABLE IF NOT EXISTS sys_user(id BIGINT AUTO_INCREMENT PRIMARY KEY,username VARCHAR(64) UNIQUE NOT NULL,password_hash VARCHAR(100) NOT NULL,role_id BIGINT NOT NULL,enabled BOOLEAN NOT NULL DEFAULT TRUE, FOREIGN KEY(role_id) REFERENCES sys_role(id));
CREATE TABLE IF NOT EXISTS city(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(64) NOT NULL
);
CREATE TABLE IF NOT EXISTS company(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL
);
CREATE TABLE IF NOT EXISTS insurance_policy(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL,
 type VARCHAR(64) NOT NULL,
 content TEXT NOT NULL
);
ALTER TABLE insurance_policy ADD COLUMN IF NOT EXISTS publisher VARCHAR(160);
ALTER TABLE insurance_policy ADD COLUMN IF NOT EXISTS published_on DATE;
ALTER TABLE insurance_policy ADD COLUMN IF NOT EXISTS effective_on DATE;
ALTER TABLE insurance_policy ADD COLUMN IF NOT EXISTS source_url VARCHAR(1024);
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
CREATE TABLE IF NOT EXISTS doctor(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 doctor_no VARCHAR(32) NOT NULL UNIQUE,
 name VARCHAR(64) NOT NULL,
 department VARCHAR(64) NOT NULL,
 title VARCHAR(64) NOT NULL,
 city_id BIGINT NOT NULL,
 user_id BIGINT NOT NULL UNIQUE,
 FOREIGN KEY(user_id) REFERENCES sys_user(id),
 FOREIGN KEY(city_id) REFERENCES city(id)
);
ALTER TABLE doctor ADD COLUMN IF NOT EXISTS department_id BIGINT REFERENCES department(id);
CREATE TABLE IF NOT EXISTS demo_seed(seed_key VARCHAR(64) PRIMARY KEY);
CREATE TABLE IF NOT EXISTS company_policy(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 company_id BIGINT NOT NULL,
 name VARCHAR(128) NOT NULL,
 type VARCHAR(64) NOT NULL,
 content TEXT NOT NULL,
 FOREIGN KEY(company_id) REFERENCES company(id)
);
CREATE TABLE IF NOT EXISTS drug(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL,
 spec VARCHAR(128) NOT NULL,
 company_id BIGINT NOT NULL,
 insurance_id BIGINT,
 image_path VARCHAR(255),
 FOREIGN KEY(company_id) REFERENCES company(id),
 FOREIGN KEY(insurance_id) REFERENCES insurance_policy(id)
);
CREATE TABLE IF NOT EXISTS material(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL,
 description TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sale_site(
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(128) NOT NULL,
 city_id BIGINT NOT NULL,
 address VARCHAR(255) NOT NULL,
 longitude DECIMAL(10,7),
 latitude DECIMAL(9,7),
 is_pharmacy BOOLEAN NOT NULL DEFAULT FALSE,
 FOREIGN KEY(city_id) REFERENCES city(id)
);
CREATE TABLE IF NOT EXISTS site_drug(
 site_id BIGINT NOT NULL,
 drug_id BIGINT NOT NULL,
 quantity INT NOT NULL CHECK (quantity >= 0),
 PRIMARY KEY(site_id,drug_id),
 FOREIGN KEY(site_id) REFERENCES sale_site(id),
 FOREIGN KEY(drug_id) REFERENCES drug(id)
);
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

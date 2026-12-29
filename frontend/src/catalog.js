export const catalog = {
  "/doctors": {
    "title": "医师管理",
    "component": "DoctorList",
    "fields": {
      "doctorNo": "医师编号",
      "name": "姓名",
      "cityId": "所属城市",
      "hospitalId": "所属医院",
      "departmentId": "所属科室",
      "title": "职称"
    }
  },
  "/hospitals": {
    "title": "医院管理",
    "component": "HospitalList",
    "fields": {"name":"医院名称","cityId":"所属城市","address":"医院地址","longitude":"经度","latitude":"纬度"}
  },
  "/companies": {
    "title": "医药公司",
    "component": "CompanyList",
    "fields": {
      "name": "公司名称"
    }
  },
  "/company-policies": {
    "title": "公司政策",
    "component": "PolicyList",
    "fields": {
      "companyId": "所属公司",
      "name": "政策名称",
      "type": "类型",
      "content": "正文"
    }
  },
  "/cities": {
    "title": "城市信息",
    "component": "CityList",
    "fields": {
      "name": "城市名称"
    }
  },
  "/insurance-policies": {
    "title": "医保政策",
    "component": "InsuranceList",
    "fields": {
      "name": "政策名称",
      "type": "类型",
      "publisher": "发布单位",
      "publishedOn": "发布日期",
      "effectiveOn": "生效日期",
      "sourceUrl": "官方原文链接",
      "content": "政策内容"
    }
  },
  "/drugs": {
    "title": "药品信息",
    "component": "DrugList",
    "fields": {
      "name": "药品名称",
      "spec": "规格",
      "companyId": "所属公司",
      "insuranceId": "医保政策"
    }
  },
  "/materials": {
    "title": "必备材料",
    "component": "MaterialList",
    "fields": {
      "name": "材料名称",
      "description": "材料说明"
    }
  },
  "/sites": {
    "title": "销售地点",
    "component": "SiteList",
    "fields": {
      "name": "地点名称",
      "cityId": "所属城市",
      "address": "详细地址",
      "longitude": "经度",
      "latitude": "纬度",
      "isPharmacy": "药店"
    }
  }
}
export const refs={hospitalId:'/hospitals',departmentId:'/departments',cityId:'/cities',companyId:'/companies',insuranceId:'/insurance-policies'}
export const optional=['longitude','latitude','insuranceId','isPharmacy','publisher','publishedOn','effectiveOn','sourceUrl']

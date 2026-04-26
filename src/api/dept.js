import request from "@/utils/request";
// 推荐写法：使用 data 对象
export const login = (userphone, password) => {
  return request.post('/login', {
    userphone: userphone,
    password: password
  })
}

//存储单词
export const saveWord = (data) => {
  return request.post('/saveWord', data)
}
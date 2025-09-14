let users = [];

function addUser(user) {
  users.push(user);
}

function findUser(username) {
  return users.find(u => u.username === username);
}

module.exports = { users, addUser, findUser };

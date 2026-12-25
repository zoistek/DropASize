// Premium AI limits lowered to fit a $3/month cap: 30 coach chats, 20 food logs, 10 recipes a day (patch 93 and the paywall list are in the base file).
module.exports = (p) => {
  p.one('"Free: 10 Coach chats a day. Premium: 50. Resets at midnight UK time."', '"Free: 10 Coach chats a day. Premium: 30. Resets at midnight UK time."');
  p.one("'50 coach messages and 50 AI food logs a day','20 AI recipes a day, plus meal plans and shopping lists'", "'30 coach messages and 20 AI food logs a day','10 AI recipes a day, plus meal plans and shopping lists'");
};

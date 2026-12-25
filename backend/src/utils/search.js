// Treat user search as literal text, never an executable regular expression.
function literalSearch(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}
module.exports = { literalSearch };

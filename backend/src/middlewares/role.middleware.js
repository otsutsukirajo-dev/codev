export function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return response.status(403).json({ error: 'FORBIDDEN', message: 'Vous n’avez pas les droits nécessaires.' });
    }
    return next();
  };
}

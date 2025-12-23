import AuditLog from '../models/AuditLog.js';

export const auditLog = (action, entity) => {
  return async (req, res, next) => {
    // Store original json method
    const originalJson = res.json.bind(res);

    // Override json method to capture response
    res.json = function (data) {
      // Log audit after response
      if (req.user && res.statusCode < 400) {
        AuditLog.create({
          action,
          entity,
          entityId: req.params.id || req.body.id || null,
          performedBy: req.user._id,
          changes: req.method !== 'GET' ? req.body : null,
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('user-agent'),
        }).catch((err) => console.error('Audit log error:', err));
      }

      return originalJson(data);
    };

    next();
  };
};


import { Request, RequestHandler, Response } from 'express';

export class CheckHealthController {
  public getRoot: RequestHandler = (_req: Request, res: Response) => {
    res.json({
      success: true,
      message: 'Welcome to Air Quality Monitoring System API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        devices: '/api/devices',
        measurements: '/api/measurements',
        alerts: '/api/alerts',
        dashboard: '/api/dashboard',
        telemetry: '/api/telemetry',
      },
    });
  };

  public getHealth: RequestHandler = (req: Request, res: Response) => {
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  };
}

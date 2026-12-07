<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends BaseApiController
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(50, max(5, (int) $request->integer('per_page', 15)));

        $query = ActivityLog::query()->with('user:id,name,email');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('action', 'like', "%{$search}%")
                    ->orWhere('module', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            });
        }

        if ($module = trim((string) $request->query('module', ''))) {
            $query->where('module', $module);
        }

        if ($action = trim((string) $request->query('action', ''))) {
            $query->where('action', $action);
        }

        if ($userId = $request->query('user_id')) {
            $query->where('user_id', (int) $userId);
        }

        if ($dateFrom = $request->query('date_from')) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $request->query('date_to')) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $paginator = $query->latest('created_at')->paginate($perPage);

        $modules = ActivityLog::query()->select('module')->distinct()->orderBy('module')->pluck('module')->values();
        $actions = ActivityLog::query()->select('action')->distinct()->orderBy('action')->pluck('action')->values();

        return $this->success(
            $paginator->getCollection()->map(fn (ActivityLog $log) => $this->transformLog($log))->values(),
            'Log aktivitas berhasil dimuat.',
            200,
            [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'filters' => [
                    'modules' => $modules,
                    'actions' => $actions,
                ],
            ]
        );
    }

    public function show(ActivityLog $activityLog): JsonResponse
    {
        $activityLog->load('user:id,name,email');

        return $this->success($this->transformLog($activityLog), 'Detail log aktivitas berhasil dimuat.');
    }

    private function transformLog(ActivityLog $log): array
    {
        return [
            'id' => $log->id,
            'action' => $log->action,
            'module' => $log->module,
            'subject_type' => $log->subject_type,
            'subject_id' => $log->subject_id,
            'description' => $log->description,
            'properties' => $log->properties,
            'ip_address' => $log->ip_address,
            'user_agent' => $log->user_agent,
            'user' => $log->user ? [
                'id' => $log->user->id,
                'name' => $log->user->name,
                'email' => $log->user->email,
            ] : null,
            'created_at' => $log->created_at?->toISOString(),
        ];
    }
}

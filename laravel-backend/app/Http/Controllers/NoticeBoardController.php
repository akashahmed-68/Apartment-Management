<?php

namespace App\Http\Controllers;

use App\Models\Notice;
use App\Models\Poll;
use App\Models\PollOption;
use App\Models\PollVote;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class NoticeBoardController extends ApiController
{
    // GET /api/notices
    public function indexNotices(Request $request): JsonResponse
    {
        $notices = Notice::where(function ($q) {
                $q->whereNull('expires_at')
                  ->orWhere('expires_at', '>', now());
            })
            ->orderByRaw("FIELD(priority, 'urgent', 'normal')")
            ->orderByDesc('created_at')
            ->get();

        return $this->successResponse($notices);
    }

    // POST /api/notices
    public function storeNotice(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title'      => 'required|string|max:255',
            'body'       => 'required|string',
            'priority'   => 'nullable|in:normal,urgent',
            'expires_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        $notice = Notice::create([
            'owner_id'   => $request->user()->owner_id,
            'created_by' => $request->user()->id,
            'title'      => $request->title,
            'body'       => $request->body,
            'priority'   => $request->priority ?? 'normal',
            'expires_at' => $request->expires_at,
        ]);

        return $this->createdResponse($notice, 'Notice published.');
    }

    // DELETE /api/notices/{id}
    public function destroyNotice(int $id): JsonResponse
    {
        $notice = Notice::findOrFail($id);
        $notice->delete();
        return $this->noContentResponse();
    }

    // GET /api/polls
    public function indexPolls(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $polls = Poll::with(['options' => function ($q) {
                $q->withCount('votes');
            }])
            ->withCount('votes')
            ->get()
            ->map(function ($poll) use ($userId) {
                $hasVoted = PollVote::where('poll_id', $poll->id)
                    ->where('user_id', $userId)
                    ->exists();

                return array_merge($poll->toArray(), ['has_voted' => $hasVoted]);
            });

        return $this->successResponse($polls);
    }

    // POST /api/polls
    public function storePoll(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'question' => 'required|string|max:500',
            'options'  => 'required|array|min:2',
            'options.*' => 'required|string|max:255',
            'ends_at'  => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Validate at least 2 non-empty options
        $nonEmpty = array_filter($request->options, fn ($o) => trim($o) !== '');
        if (count($nonEmpty) < 2) {
            return $this->errorResponse('VALIDATION_ERROR', 'At least 2 non-empty options are required.', 422);
        }

        $poll = DB::transaction(function () use ($request) {
            $poll = Poll::create([
                'owner_id'   => $request->user()->owner_id,
                'created_by' => $request->user()->id,
                'question'   => $request->question,
                'ends_at'    => $request->ends_at,
                'is_active'  => true,
            ]);

            foreach ($request->options as $optionText) {
                if (trim($optionText) !== '') {
                    PollOption::create([
                        'poll_id'     => $poll->id,
                        'option_text' => $optionText,
                    ]);
                }
            }

            return $poll;
        });

        return $this->createdResponse($poll->load('options'), 'Poll created.');
    }

    // POST /api/polls/{id}/vote
    public function vote(Request $request, int $id): JsonResponse
    {
        $poll = Poll::with('options')->findOrFail($id);

        if (! $poll->is_active) {
            return $this->errorResponse('POLL_CLOSED', 'This poll is closed.', 404);
        }

        if ($poll->ends_at && $poll->ends_at->isPast()) {
            return $this->errorResponse('POLL_EXPIRED', 'This poll has expired.', 404);
        }

        $validator = Validator::make($request->all(), [
            'option_id' => 'required|integer',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('VALIDATION_ERROR', $validator->errors()->first(), 422);
        }

        // Verify option belongs to this poll
        $option = $poll->options->firstWhere('id', $request->option_id);
        if (! $option) {
            return $this->errorResponse('NOT_FOUND', 'Option not found in this poll.', 404);
        }

        $userId = $request->user()->id;

        // One vote per user per poll
        if (PollVote::where('poll_id', $id)->where('user_id', $userId)->exists()) {
            return $this->errorResponse('ALREADY_VOTED', 'You have already voted on this poll.', 409);
        }

        PollVote::create([
            'poll_id'   => $id,
            'option_id' => $request->option_id,
            'user_id'   => $userId,
            'voted_at'  => now(),
        ]);

        return $this->successResponse(null, 'Vote recorded.');
    }

    // PUT /api/polls/{id}/close
    public function closePoll(int $id): JsonResponse
    {
        $poll = Poll::findOrFail($id);
        $poll->update(['is_active' => false]);
        return $this->successResponse($poll, 'Poll closed.');
    }

    // DELETE /api/polls/{id}
    public function destroyPoll(int $id): JsonResponse
    {
        $poll = Poll::findOrFail($id);
        $poll->delete();
        return $this->noContentResponse();
    }
}

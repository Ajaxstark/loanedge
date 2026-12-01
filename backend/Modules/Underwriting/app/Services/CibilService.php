<?php

namespace Modules\Underwriting\Services;

class CibilService
{
    /**
     * Generate CIBIL score based on:
     * - Fake history (from PAN)
     * - Current data (from application)
     */
    public function generateScore(array $data): array
    {
        $pan = strtoupper($data['pan_number'] ?? '');
        $age = $this->calculateAge($data['date_of_birth'] ?? null);
        $income = (float) ($data['monthly_income'] ?? 0);
        $employmentType = $data['employment_type'] ?? 'salaried';
        $existingEmi = (float) ($data['existing_emi'] ?? 0);
        $requestedAmount = (float) ($data['requested_amount'] ?? 0);

        /* ------------------------------------------------------------
         * 1. Fake History from PAN (60% weight)
         * ------------------------------------------------------------ */
        $historyScore = $this->generateFakeHistory($pan);

        /* ------------------------------------------------------------
         * 2. Current Data Score (40% weight)
         * ------------------------------------------------------------ */
        $currentScore = $this->calculateCurrentScore(
            $age,
            $income,
            $employmentType,
            $existingEmi,
            $requestedAmount
        );

        /* ------------------------------------------------------------
         * 3. Mix (60% History + 40% Current)
         * ------------------------------------------------------------ */
        $finalScore = (int) round(($historyScore * 0.6) + ($currentScore * 0.4));

        // Clamp between 300 and 900
        $finalScore = max(300, min(900, $finalScore));

        /* ------------------------------------------------------------
         * 4. Risk Category
         * ------------------------------------------------------------ */
        $riskCategory = $this->calculateRiskCategory($finalScore);

        return [
            'score' => $finalScore,
            'risk_category' => $riskCategory,
            'history_score' => $historyScore,
            'current_score' => $currentScore,
            'factors' => [
                'age' => $age,
                'income' => $income,
                'employment_type' => $employmentType,
                'existing_emi' => $existingEmi,
                'requested_amount' => $requestedAmount,
            ],
            'generated_at' => now()->toDateTimeString(),
        ];
    }

    /**
     * Fake history generate karo PAN se (Deterministic)
     */
    private function generateFakeHistory(string $pan): int
    {
        if (empty($pan)) {
            return 700; // default
        }

        // PAN ka hash lo
        $hash = crc32($pan);

        // Hash se 600-850 ke beech score generate karo
        $score = 600 + ($hash % 250);

        return $score;
    }

    /**
     * Current data se score calculate karo
     */
    private function calculateCurrentScore(
        int $age,
        float $income,
        string $employmentType,
        float $existingEmi,
        float $requestedAmount
    ): int {
        $score = 700; // Base score

        /* Age Factor */
        if ($age >= 18 && $age <= 25) {
            $score -= 50;
        } elseif ($age >= 26 && $age <= 35) {
            $score += 25;
        } elseif ($age >= 36 && $age <= 50) {
            $score += 50;
        } elseif ($age >= 51 && $age <= 60) {
            $score += 10;
        } else {
            $score -= 30;
        }

        /* Income Factor */
        if ($income < 25000) {
            $score -= 75;
        } elseif ($income < 50000) {
            $score -= 25;
        } elseif ($income < 100000) {
            $score += 25;
        } else {
            $score += 50;
        }

        /* Employment Factor */
        if ($employmentType === 'salaried') {
            $score += 25;
        } elseif ($employmentType === 'self_employed') {
            $score += 10;
        } else {
            $score -= 100;
        }

        /* EMI Ratio Factor */
        if ($income > 0) {
            $emiRatio = ($existingEmi / $income) * 100;

            if ($emiRatio == 0) {
                $score += 25;
            } elseif ($emiRatio < 30) {
                $score += 10;
            } elseif ($emiRatio < 50) {
                $score -= 25;
            } else {
                $score -= 75;
            }
        }

        /* Loan Amount vs Income Factor */
        if ($income > 0) {
            $loanRatio = $requestedAmount / $income;

            if ($loanRatio <= 1) {
                $score += 25;
            } elseif ($loanRatio <= 3) {
                $score += 0;
            } elseif ($loanRatio <= 5) {
                $score -= 25;
            } else {
                $score -= 50;
            }
        }

        return max(300, min(900, $score));
    }

    /**
     * Age calculate karo DOB se
     */
    private function calculateAge(?string $dob): int
    {
        if (!$dob) {
            return 30; // default
        }

        try {
            $birthDate = new \DateTime($dob);
            $today = new \DateTime();
            $age = $today->diff($birthDate)->y;

            return $age;
        } catch (\Exception $e) {
            return 30;
        }
    }

    /**
     * Risk category calculate karo score se
     */
    private function calculateRiskCategory(int $score): string
    {
        if ($score >= 750) {
            return 'low';
        } elseif ($score >= 650) {
            return 'medium';
        } else {
            return 'high';
        }
    }
}
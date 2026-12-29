<?php

namespace App\Models\Concerns;

use Illuminate\Contracts\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\ModelNotFoundException;

/**
 * Answers 404 for a non-numeric ID in a URL; PostgreSQL would fail the query with an error.
 */
trait HasNumericRouteKey
{
    public function resolveRouteBindingQuery($query, $value, $field = null): Builder
    {
        if (($field ?? $this->getRouteKeyName()) === $this->getKeyName() && ! ctype_digit((string) $value)) {
            throw (new ModelNotFoundException)->setModel(static::class, [$value]);
        }

        return parent::resolveRouteBindingQuery($query, $value, $field);
    }
}

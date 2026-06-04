<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailLead extends Model
{
    protected $guarded = ['id'];

    protected $table = 'email_lead';
    public function leads()
    {
        return $this->belongsToMany(Setting::class);
    }
}
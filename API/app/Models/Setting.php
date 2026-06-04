<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $guarded = ['id'];

    public function users()
    {
        return $this->belongsTo(User::class);
    }

    // Fix the typo and match the controller's expected name
    public function daysSetting()
    {
        return $this->hasMany(DaysSetting::class, 'settings_id');
    }

    public function campaigns()
    {
        return $this->hasMany(Campaign::class);
    }
}
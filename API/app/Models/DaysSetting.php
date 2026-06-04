<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DaysSetting extends Model
{
    protected $guarded = ['id'];

    // Specify the table name if it's not the default plural
    protected $table = 'days_settings';

    public function settings()
    {
        return $this->belongsTo(Setting::class, 'settings_id');
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Template;

class Campaign extends Model
{
    /** @use HasFactory<\Database\Factories\CampaignFactory> */
    use HasFactory;
    protected $fillable = ['name', 'id_user', 'id_template', 'statut', 'settings_id'];

    public function template()
    {
        return $this->belongsTo(Template::class, 'id_template');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function leads()
    {
        return $this->belongsToMany(Lead::class)->withPivot('idStopped');
    }

    public function emailSettings()
    {
        return $this->belongsToMany(EmailSetting::class);
    }

    public function settings()
    {
        return $this->belongsTo(Setting::class, 'settings_id');
    }
}
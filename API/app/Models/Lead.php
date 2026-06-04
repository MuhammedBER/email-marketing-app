<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $guarded = ['id'];
    public function users()
    {
        return $this->belongsTo(User::class);
    }
    public function emailLeads()
    {
        return $this->belongsToMany(EmailLead::class);
    }
    public function campaigns()
    {
        return $this->belongsToMany(Campaign::class)->withPivot('idStopped');
    }
}
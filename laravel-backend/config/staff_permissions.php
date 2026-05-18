<?php

/*
|--------------------------------------------------------------------------
| Staff Type Permissions
|--------------------------------------------------------------------------
|
| Maps each staff_type to the permissions they are granted.
| These permissions are loaded at login time and encoded into the
| Sanctum token abilities for staff users.
|
*/

return [
    'security' => [
        'manage-visitors',
        'view-notifications',
    ],

    'technician' => [
        'manage-complaints',
        'manage-maintenance',
        'submit-complaint',
        'view-notifications',
    ],

    'accountant' => [
        'view-payments',
        'manage-rent',
        'manage-expenses',
        'view-notifications',
    ],
];

'use strict';

/**
 * Who the current user is and what they may do.
 *
 * The user belongs to the request being handled: lib/request-context.js puts
 * the OpenMRS user from request.auth.credentials.openmrsUser in the request's
 * context, and getUser() and the privilege checks read it from there. Before,
 * one module variable held whoever logged in last, so concurrent requests
 * could act as another user. Outside a request, setUser sets a process-wide
 * fallback.
 */
var authorizer = {};
var requestContext = require('../lib/request-context');
var fallbackState = userState(null);
var analytics = require('../dao/analytics/etl-analytics-dao');
var _ = require('underscore');

const PRIVILEGES = {
  canViewPatient: 'View Patients',
  canViewDataAnalytics: 'View Data Analytics',
  canViewDataEntryStats: 'View POC Data entry statitsisc',
  canViewClinicDashBoard: 'View Clinic Dashboard'
};

var reportPrivileges = {
  'daily-appointments': [
    PRIVILEGES.canViewClinicDashBoard,
    PRIVILEGES.canViewPatient
  ],
  'daily-attendance': [
    PRIVILEGES.canViewClinicDashBoard,
    PRIVILEGES.canViewPatient
  ],
  'daily-has-not-returned': [
    PRIVILEGES.canViewClinicDashBoard,
    PRIVILEGES.canViewPatient
  ],
  attended: [PRIVILEGES.canViewClinicDashBoard],
  scheduled: [PRIVILEGES.canViewClinicDashBoard],
  'clinical-hiv-comparative-overview-report': [PRIVILEGES.canViewDataAnalytics],
  'clinical-art-overview-report': [PRIVILEGES.canViewDataAnalytics],
  'clinical-patient-care-status-overview-report': [
    PRIVILEGES.canViewDataAnalytics
  ],
  'MOH-731-report': [PRIVILEGES.canViewDataAnalytics],
  'MOH-731-allsites-report': [PRIVILEGES.canViewDataAnalytics],
  'MOH-731-report-2017': [PRIVILEGES.canViewDataAnalytics],
  'patient-register-report': [
    PRIVILEGES.canViewPatient,
    PRIVILEGES.canViewDataAnalytics
  ],
  'hiv-summary-report': [PRIVILEGES.canViewDataAnalytics],
  'clinic-comparator-report': [PRIVILEGES.canViewDataAnalytics],
  'hiv-summary-monthly-report': [PRIVILEGES.canViewDataAnalytics],
  'clinical-reminder-report': [PRIVILEGES.canViewPatient],
  'labs-report': [PRIVILEGES.canViewPatient, PRIVILEGES.canViewDataAnalytics],
  'viral-load-monitoring-report': [
    PRIVILEGES.canViewPatient,
    PRIVILEGES.canViewDataAnalytics
  ],
  'medical-history-report': [PRIVILEGES.canViewPatient],
  'clinic-lab-orders-report': [
    PRIVILEGES.canViewClinicDashBoard,
    PRIVILEGES.canViewPatient
  ],
  'patient-status-change-tracker-report': [PRIVILEGES.canViewDataAnalytics],
  'patient-care-cascade-report': [PRIVILEGES.canViewDataAnalytics],
  'cohort-report': [PRIVILEGES.canViewPatient],
  'patient-referral-report': [PRIVILEGES.canViewDataAnalytics]
};

const SUPERUSER_ROLES = ['System Developer'];

function displays(items) {
  return (items || []).map(function (item) {
    return item.display;
  });
}

function userState(openmrsUser) {
  return {
    user: openmrsUser,
    privileges: openmrsUser ? displays(openmrsUser.privileges) : [],
    roles: openmrsUser ? displays(openmrsUser.roles) : []
  };
}

// The current request's user state, built on first use; the fallback outside
// a request.
function currentState() {
  var store = requestContext.getStore();
  if (!store) {
    return fallbackState;
  }
  if (!store.authorizer) {
    store.authorizer = userState(store.user || null);
  }
  return store.authorizer;
}

authorizer.setUser = function (openmrsUser) {
  var store = requestContext.getStore();
  if (store) {
    store.user = openmrsUser;
    store.authorizer = userState(openmrsUser);
  } else {
    fallbackState = userState(openmrsUser);
  }
};

authorizer.getUser = function () {
  return currentState().user;
};

authorizer.getCurrentUserPreviliges = function () {
  return currentState().privileges;
};

authorizer.getCurrentUserRoles = function () {
  return currentState().roles;
};

// The privilege names of an OpenMRS user, without making them the current
// user. Login uses this to build the credentials' role.
authorizer.getUserPrivileges = function (openmrsUser) {
  return userState(openmrsUser).privileges;
};

authorizer.getAllPrivileges = function () {
  return PRIVILEGES;
};

authorizer.getAllPrivilegesArray = function () {
  const allPrivileges = [];

  for (let prop in PRIVILEGES) {
    allPrivileges.push(PRIVILEGES[prop]);
  }

  return allPrivileges;
};

authorizer.hasPrivilege = function (privilege) {
  if (authorizer.isSuperUser()) {
    return true;
  }
  var currentUserPrivileges = currentState().privileges;
  console.log(
    'Current user privileges: ',
    JSON.stringify(currentUserPrivileges)
  );
  console.log('Looking for privilege: ', privilege);
  if (currentUserPrivileges.indexOf(privilege) > -1) {
    return true;
  }
  return false;
};

authorizer.hasPrivileges = function (arrayOfPrivileges) {
  if (authorizer.isSuperUser()) {
    return true;
  }

  let hasPrivilege = true;

  for (var i = 0; i < arrayOfPrivileges.length; i++) {
    if (!authorizer.hasPrivilege(arrayOfPrivileges[i])) {
      hasPrivilege = false;
      break;
    }
  }
  return hasPrivilege;
};

authorizer.hasReportAccess = function (reportName) {
  var hasAccess = false;
  var requiredPrivileges = reportPrivileges[reportName];

  if (requiredPrivileges) {
    hasAccess = authorizer.hasPrivileges(requiredPrivileges);
  }
  return hasAccess;
};

authorizer.isSuperUser = function () {
  return true; //for now all users are super users
  /** Disabled for now
   for (var i = 0; i < SUPERUSER_ROLES.length; i++) {
       var role = SUPERUSER_ROLES[i];
       if (currentUserRoles.indexOf(role) > -1) {
           return true;
       }
   }

   return false;**/
};

authorizer.getUserAuthorizedLocations = function (userProperties, callback) {
  const authorized = [];
  try {
    resolveLocationName(userProperties, 'aggregate', (aggregateResults) => {
      try {
        authorized.push.apply(authorized, aggregateResults);
        resolveLocationName(
          userProperties,
          'operational',
          (operationalResults) => {
            try {
              authorized.push.apply(authorized, operationalResults);
              callback(authorized);
            } catch (err) {
              console.error('Error processing operational results:', err);
              callback(authorized);
            }
          }
        );
      } catch (err) {
        console.error('Error processing aggregate results:', err);
        callback(authorized);
      }
    });
  } catch (err) {
    console.error('Error in getUserAuthorizedLocations:', err);
    callback([]);
  }
};

function resolveLocationName(userProperties, type, callback) {
  const authorized = [];
  for (var key in userProperties) {
    if (type === 'operational') {
      if (/^grantAccessToLocationOperationalData/.test(key)) {
        if (userProperties[key] === '*') {
          // If 'All' access, return immediately with only the "All" object
          return callback([
            {
              uuid: userProperties[key],
              name: 'All',
              type: 'operational'
            }
          ]);
        } else {
          authorized.push(userProperties[key]);
        }
      }
    } else if (type === 'aggregate') {
      if (/^grantAccessToLocationAggregateData/.test(key)) {
        if (userProperties[key] === '*') {
          // If 'All' access, return immediately with only the "All" object
          return callback([
            {
              uuid: userProperties[key],
              name: 'All',
              type: 'aggregate'
            }
          ]);
        } else {
          authorized.push(userProperties[key]);
        }
      }
    }
  }

  if (authorized.length > 0) {
    // Extract UUIDs for lookup
    const uuids = authorized.map((item) =>
      typeof item === 'object' ? item.uuid : item
    );

    try {
      analytics.resolveLocationUuidsToName(uuids, (results) => {
        try {
          const resolveLocationUuids = [];
          _.each(results, (result) => {
            if (type === 'operational') {
              resolveLocationUuids.push({
                uuid: result.uuid,
                name: result.name,
                type: 'operational'
              });
            } else if (type === 'aggregate') {
              resolveLocationUuids.push({
                uuid: result.uuid,
                name: result.name,
                type: 'aggregate'
              });
            }
          });
          callback(resolveLocationUuids);
        } catch (err) {
          console.error('Error processing location resolution results:', err);
          callback([]);
        }
      });
    } catch (err) {
      console.error('Error calling resolveLocationUuidsToName:', err);
      callback([]);
    }
  } else {
    //for users whose privileges are not set
    callback(authorized);
  }
}

module.exports = authorizer;

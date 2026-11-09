class ScenarioSettings {
  // Normal values
  int normalHr;
  int normalSys;
  int normalDia;
  double normalOxy;
  double normalTemp;
  double normalLat;
  double normalLon;
  int normalBattery;

  // Alert triggers
  int highHr;
  int lowHr;
  int highSys;
  int highDia;
  int lowSys;
  int lowDia;
  double lowOxy;
  double highTemp;
  double lowTemp;
  double alertLat;
  double alertLon;
  int lowBattery;

  // Auto loop settings
  int autoIntervalSeconds;
  bool autoSimulateRandomWalk;

  ScenarioSettings({
    this.normalHr = 75,
    this.normalSys = 120,
    this.normalDia = 80,
    this.normalOxy = 98.0,
    this.normalTemp = 36.6,
    this.normalLat = 21.020414,
    this.normalLon = 105.791226,
    this.normalBattery = 90,
    this.highHr = 145,
    this.lowHr = 42,
    this.highSys = 185,
    this.highDia = 125,
    this.lowSys = 85,
    this.lowDia = 55,
    this.lowOxy = 88.0,
    this.highTemp = 39.2,
    this.lowTemp = 34.5,
    this.alertLat = 21.218712,
    this.alertLon = 105.804176,
    this.lowBattery = 10,
    this.autoIntervalSeconds = 10,
    this.autoSimulateRandomWalk = true,
  });

  Map<String, dynamic> toJson() => {
        'normalHr': normalHr,
        'normalSys': normalSys,
        'normalDia': normalDia,
        'normalOxy': normalOxy,
        'normalTemp': normalTemp,
        'normalLat': normalLat,
        'normalLon': normalLon,
        'normalBattery': normalBattery,
        'highHr': highHr,
        'lowHr': lowHr,
        'highSys': highSys,
        'highDia': highDia,
        'lowSys': lowSys,
        'lowDia': lowDia,
        'lowOxy': lowOxy,
        'highTemp': highTemp,
        'lowTemp': lowTemp,
        'alertLat': alertLat,
        'alertLon': alertLon,
        'lowBattery': lowBattery,
        'autoIntervalSeconds': autoIntervalSeconds,
        'autoSimulateRandomWalk': autoSimulateRandomWalk,
      };

  factory ScenarioSettings.fromJson(Map<String, dynamic> json) =>
      ScenarioSettings(
        normalHr: json['normalHr'] as int? ?? 75,
        normalSys: json['normalSys'] as int? ?? 120,
        normalDia: json['normalDia'] as int? ?? 80,
        normalOxy: (json['normalOxy'] as num?)?.toDouble() ?? 98.0,
        normalTemp: (json['normalTemp'] as num?)?.toDouble() ?? 36.6,
        normalLat: (json['normalLat'] as num?)?.toDouble() ?? 21.020414,
        normalLon: (json['normalLon'] as num?)?.toDouble() ?? 105.791226,
        normalBattery: json['normalBattery'] as int? ?? 90,
        highHr: json['highHr'] as int? ?? 145,
        lowHr: json['lowHr'] as int? ?? 42,
        highSys: json['highSys'] as int? ?? 185,
        highDia: json['highDia'] as int? ?? 125,
        lowSys: json['lowSys'] as int? ?? 85,
        lowDia: json['lowDia'] as int? ?? 55,
        lowOxy: (json['lowOxy'] as num?)?.toDouble() ?? 88.0,
        highTemp: (json['highTemp'] as num?)?.toDouble() ?? 39.2,
        lowTemp: (json['lowTemp'] as num?)?.toDouble() ?? 34.5,
        alertLat: (json['alertLat'] as num?)?.toDouble() ?? 21.218712,
        alertLon: (json['alertLon'] as num?)?.toDouble() ?? 105.804176,
        lowBattery: json['lowBattery'] as int? ?? 10,
        autoIntervalSeconds: json['autoIntervalSeconds'] as int? ?? 10,
        autoSimulateRandomWalk: json['autoSimulateRandomWalk'] as bool? ?? true,
      );

  ScenarioSettings copy() => ScenarioSettings.fromJson(toJson());
}

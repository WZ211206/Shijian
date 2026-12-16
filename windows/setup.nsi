Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
Name "时笺 Shijian"
OutFile "..\dist\Shijian-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Shijian"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "icon.ico"
UninstallIcon "icon.ico"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "时笺"
VIAddVersionKey "CompanyName" "WZ211206"
VIAddVersionKey "FileDescription" "时笺 · 离线日历与加密日记"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "LegalCopyright" "WZ211206"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEPAGE_TITLE "安装时笺 Shijian"
!define MUI_WELCOMEPAGE_TEXT "离线日历、加密日记、便签、纪念日和时钟。$\r$\n$\r$\n使用本机的 Edge 或 Chrome 打开独立窗口，数据保存在本机。请定期导出 JSON 备份。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File "..\index.html"
 File "icon.ico"
 StrCpy $0 "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
 IfFileExists "$0" found
 StrCpy $0 "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
 IfFileExists "$0" found
 StrCpy $0 "$LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
 IfFileExists "$0" found
 StrCpy $0 "$PROGRAMFILES64\Google\Chrome\Application\chrome.exe"
 IfFileExists "$0" found
 StrCpy $0 "$PROGRAMFILES32\Google\Chrome\Application\chrome.exe"
 IfFileExists "$0" found
 StrCpy $0 "$LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
 IfFileExists "$0" found
 CreateShortcut "$DESKTOP\时笺.lnk" "$INSTDIR\index.html" "" "$INSTDIR\icon.ico"
 Goto installed
 found:
 StrCpy $1 "$INSTDIR\index.html"
 System::Call 'shlwapi::UrlCreateFromPathW(w r1, w .r2, *i ${NSIS_MAX_STRLEN}, i 0)i.r3'
 ${If} $3 != 0
  StrCpy $2 "file:///$INSTDIR\index.html"
 ${EndIf}
 CreateShortcut "$DESKTOP\时笺.lnk" "$0" '--app="$2" --user-data-dir="$LOCALAPPDATA\Shijian\WebData" --no-first-run --no-default-browser-check' "$INSTDIR\icon.ico"
 installed:
 CopyFiles /SILENT "$DESKTOP\时笺.lnk" "$SMPROGRAMS\时笺.lnk"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian" "DisplayName" "时笺 Shijian"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian" "Publisher" "WZ211206"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian" "DisplayVersion" "1.0.0"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian" "DisplayIcon" "$INSTDIR\icon.ico"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Function Launch
 ExecShell "open" "$DESKTOP\时笺.lnk"
FunctionEnd
Section "Uninstall"
 Delete "$DESKTOP\时笺.lnk"
 Delete "$SMPROGRAMS\时笺.lnk"
 Delete "$INSTDIR\index.html"
 Delete "$INSTDIR\icon.ico"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Shijian"
SectionEnd

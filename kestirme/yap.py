import plistlib,sys
U1,U2,U3='A1B2C3D4-0001-4000-8000-000000000001','A1B2C3D4-0002-4000-8000-000000000002','A1B2C3D4-0003-4000-8000-000000000003'
att=lambda u,n:{'Value':{'OutputUUID':u,'Type':'ActionOutput','OutputName':n},'WFSerializationType':'WFTextTokenAttachment'}
tok=lambda u,n:{'Value':{'string':'\ufffc','attachmentsByRange':{'{0, 1}':{'OutputUUID':u,'Type':'ActionOutput','OutputName':n}}},'WFSerializationType':'WFTextTokenString'}
A=lambda i,**p:{'WFWorkflowActionIdentifier':'is.workflow.actions.'+i,'WFWorkflowActionParameters':p}
G='A1B2C3D4-0009-4000-8000-000000000009'
acts=[
 A('gettext',UUID=U3,WFTextActionText='https://'),
 A('downloadurl',UUID=U1,WFURL=tok(U3,'Text'),WFHTTPMethod='GET',ShowHeaders=False),
 A('gettext',UUID=U2,WFTextActionText=tok(U1,'Contents of URL')),
 A('conditional',GroupingIdentifier=G,WFControlFlowMode=0,WFCondition=99,WFConditionalActionString='bekle',WFInput={'Type':'Variable','Variable':att(U2,'Text')}),
 A('openurl',WFInput=tok(U2,'Text')),
 A('conditional',GroupingIdentifier=G,WFControlFlowMode=2),
]
w={'WFWorkflowClientVersion':'2700.0.4','WFWorkflowMinimumClientVersion':900,'WFWorkflowMinimumClientVersionString':'900','WFWorkflowIcon':{'WFWorkflowIconStartColor':4292093695,'WFWorkflowIconGlyphNumber':59511},'WFWorkflowTypes':[],'WFWorkflowInputContentItemClasses':[],'WFWorkflowOutputContentItemClasses':[],'WFWorkflowHasOutputFallback':False,'WFWorkflowHasShortcutInputVariables':False,'WFQuickActionSurfaces':[],
 'WFWorkflowImportQuestions':[{'ActionIndex':0,'Category':'Parameter','DefaultValue':'','ParameterKey':'WFTextActionText','Text':'Muzcuk Odak’tan kopyaladığın adresi buraya yapıştır'}],'WFWorkflowActions':acts}
plistlib.dump(w,open(sys.argv[1],'wb'),fmt=plistlib.FMT_BINARY)

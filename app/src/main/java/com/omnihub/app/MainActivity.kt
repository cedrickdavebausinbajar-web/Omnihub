package com.omnihub.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val HubBackground = Color(0xFF0B0D12)
private val HubSurface = Color(0xFF171B24)
private val HubAccent = Color(0xFF8B7CFF)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { OmniHubApp() }
    }
}

@Composable
private fun OmniHubApp() {
    var selected by remember { mutableIntStateOf(0) }
    val colors = darkColorScheme(
        primary = HubAccent,
        secondary = Color(0xFF55D6BE),
        background = HubBackground,
        surface = HubSurface
    )
    MaterialTheme(colorScheme = colors) {
        Surface(Modifier.fillMaxSize(), color = HubBackground) {
            Column(Modifier.fillMaxSize()) {
                Column(Modifier.weight(1f).fillMaxWidth().padding(horizontal = 22.dp, vertical = 28.dp)) {
                    Text("OMNIHUB", color = HubAccent, fontSize = 13.sp, fontWeight = FontWeight.Bold, letterSpacing = 3.sp)
                    Spacer(Modifier.height(8.dp))
                    Text(
                        when (selected) { 0 -> "Your space,\none hub."; 1 -> "Explore modules."; else -> "Preferences." },
                        color = Color.White, fontSize = 32.sp, lineHeight = 38.sp, fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(22.dp))
                    when (selected) {
                        0 -> HomeContent()
                        1 -> ModulesContent()
                        else -> SettingsContent()
                    }
                }
                NavigationBar(containerColor = HubSurface) {
                    NavigationBarItem(selected == 0, { selected = 0 }, icon = { Icon(Icons.Default.Dashboard, null) }, label = { Text("Home") })
                    NavigationBarItem(selected == 1, { selected = 1 }, icon = { Icon(Icons.Default.GridView, null) }, label = { Text("Modules") })
                    NavigationBarItem(selected == 2, { selected = 2 }, icon = { Icon(Icons.Default.Settings, null) }, label = { Text("Settings") })
                }
            }
        }
    }
}

@Composable
private fun HomeContent() {
    HubCard {
        Text("WELCOME BACK", color = HubAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Spacer(Modifier.height(10.dp))
        Text("Everything in one place.", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(6.dp))
        Text("OmniHub is your personal launchpad. Your workspace is ready for the tools you want to bring together.", color = Color(0xFFADB5C4), lineHeight = 21.sp)
    }
    Spacer(Modifier.height(14.dp))
    Text("QUICK ACCESS", color = Color(0xFF929AAA), fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
    Spacer(Modifier.height(10.dp))
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        QuickTile("Modules", "Organize tools", Modifier.weight(1f))
        QuickTile("Workspace", "Coming soon", Modifier.weight(1f))
    }
}

@Composable
private fun ModulesContent() {
    HubCard {
        Text("YOUR MODULES", color = HubAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Spacer(Modifier.height(10.dp))
        Text("A flexible hub starts here.", color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(6.dp))
        Text("No modules have been configured yet. This space is ready for the custom features you choose.", color = Color(0xFFADB5C4), lineHeight = 21.sp)
    }
}

@Composable
private fun SettingsContent() {
    HubCard {
        Text("APPEARANCE", color = HubAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Spacer(Modifier.height(8.dp))
        Text("Dark mode", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
        Text("OmniHub is currently using its dark interface.", color = Color(0xFFADB5C4))
    }
    Spacer(Modifier.height(12.dp))
    HubCard {
        Text("ABOUT OMNIHUB", color = Color.White, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(5.dp))
        Text("Version 1.0.0 · Built for Android", color = Color(0xFFADB5C4))
    }
}

@Composable
private fun HubCard(content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = HubSurface)
    ) {
        Column(Modifier.padding(20.dp)) { content() }
    }
}

@Composable
private fun QuickTile(title: String, subtitle: String, modifier: Modifier = Modifier) {
    Card(modifier = modifier, shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = HubSurface)) {
        Column(Modifier.padding(16.dp)) {
            Text(title, color = Color.White, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(5.dp))
            Text(subtitle, color = Color(0xFF929AAA), fontSize = 12.sp)
        }
    }
}
